import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { database as db } from '../db.js';
import auth from '../middleware/auth.js';
import { retrieveContext, buildRagPrompt } from '../rag.js';
import 'dotenv/config';

const router = express.Router();
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Protect all message routes
router.use(auth);

router.get('/:chatId', async (req, res) => {
  try {
    const { chatId } = req.params;

    // Check chat ownership
    const chat = await db.get('SELECT * FROM chats WHERE id = ? AND user_id = ?', [chatId, req.user.id]);
    if (!chat) {
      return res.status(404).json({ error: 'Chat not found or access denied' });
    }

    const messages = await db.all(`
      SELECT * FROM messages WHERE chat_id = ? ORDER BY created_at ASC
    `, [chatId]);
    res.json(messages);
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

router.post('/:chatId', async (req, res) => {
  const { chatId } = req.params;
  const { content, useRag = true } = req.body;

  if (!content?.trim()) return res.status(400).json({ error: 'Message content required' });

  // Check chat ownership
  const chat = await db.get('SELECT * FROM chats WHERE id = ? AND user_id = ?', [chatId, req.user.id]);
  if (!chat) {
    return res.status(404).json({ error: 'Chat not found or access denied' });
  }

  const userMsgId = uuidv4();
  await db.run(`INSERT INTO messages (id, chat_id, role, content) VALUES (?, ?, 'user', ?)`,
    [userMsgId, chatId, content]);

  if (chat.title === 'New Chat') {
    const shortTitle = content.slice(0, 50);
    await db.run(`UPDATE chats SET title = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [shortTitle, chatId]);
  } else {
    await db.run(`UPDATE chats SET updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [chatId]);
  }

  const history = await db.all(`
    SELECT role, content FROM messages WHERE chat_id = ? ORDER BY created_at ASC
  `, [chatId]);

  // Convert role 'model' from db to 'model' for Gemini (user stays user)
  let geminiHistory = history.slice(0, -1).map(msg => ({
    role: msg.role === 'model' ? 'model' : 'user',
    parts: [{ text: msg.content }]
  }));

  try {
    // Retrieve context from RAG if enabled
    let ragContext = [];
    let finalPrompt = content;

    if (useRag) {
      ragContext = await retrieveContext(req.user.id, content, 3);
    }

    if (ragContext.length > 0) {
      finalPrompt = buildRagPrompt(ragContext, content);
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const chat_session = model.startChat({
      history: geminiHistory,
      generationConfig: { maxOutputTokens: 2048 }
    });

    const result = await chat_session.sendMessage(finalPrompt);
    const aiResponse = result.response.text();

    const aiMsgId = uuidv4();
    await db.run(`INSERT INTO messages (id, chat_id, role, content) VALUES (?, ?, 'model', ?)`,
      [aiMsgId, chatId, aiResponse]);

    res.json({
      userMessage: { id: userMsgId, chat_id: chatId, role: 'user', content },
      aiMessage: { id: aiMsgId, chat_id: chatId, role: 'model', content: aiResponse },
      ragUsed: ragContext.length > 0,
      ragSources: ragContext
    });
  } catch (error) {
    console.error('Gemini error:', error);
    res.status(500).json({ error: 'Failed to get AI response', details: error.message });
  }
});

export default router;
