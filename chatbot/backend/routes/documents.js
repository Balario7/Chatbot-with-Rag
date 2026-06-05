import express from 'express';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import fileUpload from 'express-fileupload';
import auth from '../middleware/auth.js';
import { database as db } from '../db.js';
import { extractText, chunkText, validateFile, cleanupFile } from '../utils/documentProcessor.js';
import { storeDocument, getUserDocuments, deleteUserDocument, clearUserDocuments } from '../rag.js';
import 'dotenv/config';

const router = express.Router();

// Ensure upload directory exists
const UPLOAD_DIR = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// Middleware
router.use(auth);
router.use(fileUpload({ limits: { fileSize: 50 * 1024 * 1024 } })); // 50MB limit

// =====================================================
// UPLOAD DOCUMENT
// =====================================================

router.post('/upload', async (req, res) => {
  try {
    if (!req.files || !req.files.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const file = req.files.file;
    const userId = req.user.id;

    // Validate file
    validateFile(file);

    // Generate unique filename
    const fileExt = path.extname(file.name);
    const uniqueFileName = `${uuidv4()}${fileExt}`;
    const filePath = path.join(UPLOAD_DIR, uniqueFileName);

    // Save file
    await file.mv(filePath);
    console.log(`📄 File uploaded: ${file.name}`);

    // Extract text
    console.log(`🔍 Extracting text...`);
    const text = await extractText(filePath);

    if (text.length === 0) {
      cleanupFile(filePath);
      return res.status(400).json({ error: 'No text content extracted from file' });
    }

    // Chunk text
    console.log(`✂️  Chunking text...`);
    const chunks = chunkText(text, 500, 100);

    // Store in database
    console.log(`🧠 Processing chunks...`);
    const documentName = path.basename(file.name, fileExt);
    const storedChunks = await storeDocument(userId, documentName, chunks);

    // Cleanup temporary file
    cleanupFile(filePath);

    res.json({
      success: true,
      message: `Document processed successfully`,
      document: {
        name: documentName,
        chunkCount: storedChunks.length,
        fileSize: file.size,
        uploadedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(400).json({ error: error.message });
  }
});

// =====================================================
// GET USER DOCUMENTS
// =====================================================

router.get('/list', async (req, res) => {
  try {
    const userId = req.user.id;
    const documents = await getUserDocuments(userId);

    res.json({
      success: true,
      documents: documents.map(doc => ({
        name: doc.document_name,
        chunks: doc.chunk_count,
        lastUpdated: doc.last_updated
      }))
    });
  } catch (error) {
    console.error('Error fetching documents:', error);
    res.status(500).json({ error: 'Failed to fetch documents' });
  }
});

// =====================================================
// DELETE DOCUMENT
// =====================================================

router.delete('/:documentName', async (req, res) => {
  try {
    const userId = req.user.id;
    const { documentName } = req.params;

    const success = await deleteUserDocument(userId, decodeURIComponent(documentName));

    if (success) {
      res.json({ success: true, message: 'Document deleted successfully' });
    } else {
      res.status(400).json({ error: 'Failed to delete document' });
    }
  } catch (error) {
    console.error('Error deleting document:', error);
    res.status(500).json({ error: 'Failed to delete document' });
  }
});

// =====================================================
// CLEAR ALL DOCUMENTS
// =====================================================

router.delete('/clear/all', async (req, res) => {
  try {
    const userId = req.user.id;
    await clearUserDocuments(userId);

    res.json({ success: true, message: 'All documents cleared' });
  } catch (error) {
    console.error('Error clearing documents:', error);
    res.status(500).json({ error: 'Failed to clear documents' });
  }
});

export default router;
