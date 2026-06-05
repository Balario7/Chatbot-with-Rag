// =====================================================
// RAG SYSTEM (GPU SAFE)
// =====================================================

// Force CPU usage
import os from 'os';

// =====================================================
// IMPORTS
// =====================================================

import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';
import { database as db } from './db.js';
import 'dotenv/config';

// =====================================================
// CONFIGURATION
// =====================================================

const RAG_MODELS_DIR = path.join(process.cwd(), 'rag_models');
const EMBEDDINGS_CACHE = new Map(); // In-memory cache for embeddings

// Ensure models directory exists
if (!fs.existsSync(RAG_MODELS_DIR)) {
  fs.mkdirSync(RAG_MODELS_DIR, { recursive: true });
}

// =====================================================
// PYTHON-BASED EMBEDDING SERVICE
// =====================================================

/**
 * Initialize Python embedding service (runs in background)
 */
let embeddingProcess = null;

function initializeEmbeddingService() {
  if (embeddingProcess) return;

  const pythonScript = path.join(process.cwd(), 'embedding_server.py');
  
  if (fs.existsSync(pythonScript)) {
    embeddingProcess = spawn('python', [pythonScript], {
      stdio: ['pipe', 'pipe', 'pipe'],
      detached: false
    });

    embeddingProcess.stderr.on('data', (data) => {
      console.error(`[Embedding Service Error] ${data}`);
    });

    process.on('exit', () => {
      if (embeddingProcess) embeddingProcess.kill();
    });
  }
}

/**
 * Get embeddings for text using local sentence-transformers
 * Falls back to simple hash-based embeddings if models not available
 */
export async function getEmbeddings(text) {
  try {
    // Check cache first
    const cacheKey = text.substring(0, 100);
    if (EMBEDDINGS_CACHE.has(cacheKey)) {
      return EMBEDDINGS_CACHE.get(cacheKey);
    }

    // Use Python-based embeddings if available
    const embedding = await getPythonEmbeddings(text);
    EMBEDDINGS_CACHE.set(cacheKey, embedding);
    return embedding;
  } catch (error) {
    console.error('Error getting embeddings:', error);
    // Fallback to simple hash-based embedding
    return getSimpleEmbedding(text);
  }
}

/**
 * Simple fallback embedding using hash-based approach
 */
function getSimpleEmbedding(text) {
  const embedding = [];
  let hash = 0;
  
  for (let i = 0; i < text.length; i++) {
    hash = ((hash << 5) - hash) + text.charCodeAt(i);
    hash = hash & hash; // Convert to 32-bit integer
  }

  // Generate 384-dimensional embedding from hash
  for (let i = 0; i < 384; i++) {
    hash = ((hash * 9301 + 49297) % 233280) / 233280;
    embedding.push(hash);
  }

  return embedding;
}

/**
 * Get embeddings from Python service
 */
async function getPythonEmbeddings(text) {
  return new Promise((resolve) => {
    // Placeholder - will be implemented when Python service is available
    resolve(getSimpleEmbedding(text));
  });
}

// =====================================================
// DOCUMENT STORAGE & RETRIEVAL
// =====================================================

/**
 * Store document chunks with embeddings in database
 */
export async function storeDocument(userId, documentName, chunks) {
  try {
    const chunkRecords = [];

    for (const chunk of chunks) {
      const embedding = await getEmbeddings(chunk);
      const embeddingJson = JSON.stringify(embedding);

      const result = await db.run(`
        INSERT INTO document_chunks (user_id, document_name, chunk_text, embedding)
        VALUES (?, ?, ?, ?)
      `, [userId, documentName, chunk, embeddingJson]);

      chunkRecords.push({
        id: result.id,
        documentName,
        chunk
      });
    }

    console.log(`✅ Stored ${chunkRecords.length} chunks for document: ${documentName}`);
    return chunkRecords;
  } catch (error) {
    console.error('Error storing document:', error);
    throw error;
  }
}

/**
 * Retrieve relevant context from stored documents
 */
export async function retrieveContext(userId, query, topK = 3) {
  try {
    const queryEmbedding = await getEmbeddings(query);
    
    // Get all chunks for this user
    const chunks = await db.all(`
      SELECT id, chunk_text, embedding, document_name
      FROM document_chunks
      WHERE user_id = ?
    `, [userId]);

    if (chunks.length === 0) {
      return [];
    }

    // Calculate similarity scores
    const similarities = chunks.map(chunk => {
      const embeddingArray = JSON.parse(chunk.embedding);
      const similarity = cosineSimilarity(queryEmbedding, embeddingArray);
      return {
        ...chunk,
        similarity
      };
    });

    // Sort by similarity and return top K
    const results = similarities
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, topK)
      .map(r => ({
        text: r.chunk_text,
        document: r.document_name,
        similarity: r.similarity
      }));

    return results;
  } catch (error) {
    console.error('Error retrieving context:', error);
    return [];
  }
}

/**
 * Calculate cosine similarity between two embeddings
 */
function cosineSimilarity(vecA, vecB) {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  normA = Math.sqrt(normA);
  normB = Math.sqrt(normB);

  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (normA * normB);
}

/**
 * Build RAG context from retrieved chunks
 */
export function buildRagPrompt(retrievedContexts, userQuery) {
  let ragPrompt = `You are a helpful AI assistant. Use the provided context to answer the user's question.\n\n`;

  if (retrievedContexts.length > 0) {
    ragPrompt += `RELEVANT CONTEXT FROM DOCUMENTS:\n`;
    ragPrompt += `${'-'.repeat(50)}\n`;

    retrievedContexts.forEach((ctx, index) => {
      ragPrompt += `\n[From: ${ctx.document}]\n${ctx.text}\n`;
    });

    ragPrompt += `\n${'-'.repeat(50)}\n`;
    ragPrompt += `If the answer is not found in the provided context, feel free to use your general knowledge.\n\n`;
  } else {
    ragPrompt += `No relevant documents found. Please answer based on your general knowledge.\n\n`;
  }

  ragPrompt += `USER QUESTION: ${userQuery}`;

  return ragPrompt;
}

/**
 * Get user's documents metadata
 */
export async function getUserDocuments(userId) {
  try {
    const docs = await db.all(`
      SELECT DISTINCT document_name, COUNT(*) as chunk_count, MAX(created_at) as last_updated
      FROM document_chunks
      WHERE user_id = ?
      GROUP BY document_name
      ORDER BY last_updated DESC
    `, [userId]);

    return docs;
  } catch (error) {
    console.error('Error getting user documents:', error);
    return [];
  }
}

/**
 * Delete a document and its chunks
 */
export async function deleteUserDocument(userId, documentName) {
  try {
    await db.run(`
      DELETE FROM document_chunks
      WHERE user_id = ? AND document_name = ?
    `, [userId, documentName]);

    console.log(`✅ Deleted document: ${documentName}`);
    return true;
  } catch (error) {
    console.error('Error deleting document:', error);
    return false;
  }
}

/**
 * Clear all documents for a user
 */
export async function clearUserDocuments(userId) {
  try {
    await db.run(`DELETE FROM document_chunks WHERE user_id = ?`, [userId]);
    console.log(`✅ Cleared all documents for user: ${userId}`);
    return true;
  } catch (error) {
    console.error('Error clearing documents:', error);
    return false;
  }
}

export default {
  getEmbeddings,
  storeDocument,
  retrieveContext,
  buildRagPrompt,
  getUserDocuments,
  deleteUserDocument,
  clearUserDocuments,
  initializeEmbeddingService
};
