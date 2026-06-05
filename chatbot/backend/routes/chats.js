import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { database as db } from '../db.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// Apply authentication middleware to all chat routes
router.use(auth);

router.get('/', async (req, res) => {
  try {
    const chats = await db.all(`
      SELECT * FROM chats WHERE user_id = ? ORDER BY updated_at DESC
    `, [req.user.id]);
    res.json(chats);
  } catch (error) {
    console.error('Error fetching chats:', error);
    res.status(500).json({ error: 'Failed to fetch chats' });
  }
});

router.post('/', async (req, res) => {
  try {
    const id = uuidv4();
    const { title = 'New Chat' } = req.body;
    
    await db.run(`INSERT INTO chats (id, title, user_id) VALUES (?, ?, ?)`, [id, title, req.user.id]);
    const chat = await db.get(`SELECT * FROM chats WHERE id = ?`, [id]);
    res.status(201).json(chat);
  } catch (error) {
    console.error('Error creating chat:', error);
    res.status(500).json({ error: 'Failed to create chat' });
  }
});

router.patch('/:id', async (req, res) => {
  try {
    const { title } = req.body;
    const chatId = req.params.id;

    // Check ownership
    const chat = await db.get(`SELECT * FROM chats WHERE id = ? AND user_id = ?`, [chatId, req.user.id]);
    if (!chat) {
      return res.status(404).json({ error: 'Chat not found or access denied' });
    }

    await db.run(`UPDATE chats SET title = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [title, chatId]);
    res.json({ success: true });
  } catch (error) {
    console.error('Error updating chat:', error);
    res.status(500).json({ error: 'Failed to update chat' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const chatId = req.params.id;

    // Check ownership
    const chat = await db.get(`SELECT * FROM chats WHERE id = ? AND user_id = ?`, [chatId, req.user.id]);
    if (!chat) {
      return res.status(404).json({ error: 'Chat not found or access denied' });
    }

    await db.run(`DELETE FROM chats WHERE id = ?`, [chatId]);
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting chat:', error);
    res.status(500).json({ error: 'Failed to delete chat' });
  }
});

export default router;
