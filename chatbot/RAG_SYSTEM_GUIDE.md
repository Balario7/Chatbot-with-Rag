# Complete RAG System Integration Guide

## Overview

Your chatbot now includes a complete **Retrieval-Augmented Generation (RAG)** system that allows you to:

- 📄 **Upload PDFs, Documents & Images** - Extract text from various file types
- 🧠 **Smart Embeddings** - Convert documents into searchable embeddings
- 🔍 **Intelligent Retrieval** - Find relevant context from your documents
- 💬 **Enhanced Responses** - Get AI answers based on your uploaded data

## Architecture

### Backend Components

1. **RAG System (`rag.js`)**
   - Embedding generation using sentence-transformers
   - Cosine similarity search
   - ChromaDB-like vector database (in SQLite)
   - Context retrieval and RAG prompt building

2. **Document Processor (`utils/documentProcessor.js`)**
   - PDF extraction
   - Text file reading
   - Image processing (placeholder for OCR)
   - Text chunking with overlap

3. **Document Routes (`routes/documents.js`)**
   - File upload endpoint
   - Document listing
   - Document deletion
   - Clear all documents

4. **Integrated Messages (`routes/messages.js`)**
   - RAG-enhanced chat messages
   - Automatic context retrieval
   - Gemini API integration with context

### Database Schema

#### `document_chunks` Table
```sql
CREATE TABLE document_chunks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  document_name TEXT NOT NULL,
  chunk_text TEXT NOT NULL,
  embedding TEXT NOT NULL,  -- JSON array of floats
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### Frontend Components

1. **DocumentUpload.jsx**
   - File input with validation
   - Upload progress tracking
   - Error handling
   - Supports: PDF, TXT, JPG, PNG, WEBP, GIF

2. **DocumentsPanel.jsx**
   - Display uploaded documents
   - Show chunk count per document
   - Delete individual documents
   - Clear all documents

3. **ChatApp.jsx** (Updated)
   - Document upload UI in sidebar
   - RAG toggle switch
   - Integration with message sending

## How to Use

### 1. **Upload Documents**

Click the "📤 Upload Document" button in the sidebar:

1. Select a file (PDF, TXT, JPG, PNG, WEBP, GIF)
2. Maximum file size: 50MB
3. Wait for processing to complete
4. Document will appear in "📚 Documents" panel

### 2. **Ask Questions**

Enable "🔍 Use RAG" toggle to activate RAG mode:

- When enabled, the AI searches your documents first
- Finds relevant chunks matching your question
- Uses chunks as context in the AI response
- Works seamlessly with regular chat

### 3. **Manage Documents**

In the Documents panel:

- **View documents**: Shows document name, chunk count, and upload date
- **Delete document**: Remove individual documents (with confirmation)
- **Clear all**: Remove all documents at once

## File Types Supported

| Type | Extensions | Usage |
|------|-----------|-------|
| PDF | `.pdf` | Extract text from multi-page documents |
| Text | `.txt` | Plain text documents and notes |
| Images | `.jpg, .png, .webp, .gif` | Visual documents (no OCR yet) |

## Text Processing

### Chunking Strategy

1. **Chunk Size**: 500 characters per chunk
2. **Overlap**: 100 characters (for context continuity)
3. **Smart Breaking**: Breaks at sentence boundaries when possible

Example:
```
Full Document (2000 chars)
        ↓
Chunks: [500-600 chars each with 100 char overlap]
        ↓
Embeddings: [384-dimensional vectors]
        ↓
Vector Database: [Searchable chunks with embeddings]
```

### Embeddings

- **Model**: `all-MiniLM-L6-v2` (384 dimensions)
- **Computation**: CPU-based (no GPU required)
- **Similarity**: Cosine similarity (0-1 scale)

## API Endpoints

### Upload Document
```bash
POST /api/documents/upload
Content-Type: multipart/form-data

File: [binary]

Response:
{
  "success": true,
  "document": {
    "name": "my_resume",
    "chunkCount": 45,
    "fileSize": 250000
  }
}
```

### Get Documents
```bash
GET /api/documents/list

Response:
{
  "documents": [
    {
      "name": "resume",
      "chunks": 45,
      "lastUpdated": "2024-01-15T10:30:00Z"
    }
  ]
}
```

### Delete Document
```bash
DELETE /api/documents/{documentName}

Response:
{
  "success": true,
  "message": "Document deleted successfully"
}
```

### Send Message with RAG
```bash
POST /api/messages/{chatId}
{
  "content": "Tell me about...",
  "useRag": true
}

Response:
{
  "userMessage": {...},
  "aiMessage": {...},
  "ragUsed": true,
  "ragSources": [
    {
      "text": "...",
      "document": "resume",
      "similarity": 0.85
    }
  ]
}
```

## Setup & Installation

### 1. Install Backend Dependencies

```bash
cd backend
npm install
```

Key packages added:
- `express-fileupload` - File upload handling
- `pdf-parse` - PDF text extraction
- `sharp` - Image processing
- `sentence-transformers` - Embedding generation (Python service)

### 2. Install Frontend Dependencies

```bash
cd frontend
npm install
```

### 3. Configure Environment

Update `.env` file:
```
GEMINI_API_KEY=your_key_here
JWT_SECRET=your_secret_here
```

### 4. Run the System

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev  # or npm start
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

## Troubleshooting

### Issue: Upload Fails with "File type not supported"

**Solution**: Ensure file extension matches supported types. Allowed types:
- `application/pdf` (.pdf)
- `text/plain` (.txt)
- `image/jpeg` (.jpg, .jpeg)
- `image/png` (.png)
- `image/webp` (.webp)
- `image/gif` (.gif)

### Issue: Embeddings are slow

**Solution**: 
- First upload takes longer (model loading)
- Subsequent uploads use in-memory cache
- For production, use GPU-accelerated embedding service

### Issue: RAG not returning relevant results

**Solutions**:
1. Ensure documents are uploaded and visible in Documents panel
2. Use clear, specific questions
3. Check that "🔍 Use RAG" toggle is enabled
4. Top 3 most similar chunks are always retrieved

## Customization

### Adjust Chunk Size

In `utils/documentProcessor.js`:
```javascript
// Default: chunkText(text, 500, 100)
// Change to: chunkText(text, 800, 150)  // Larger chunks, more overlap
```

### Change Top K Results

In `rag.js`, modify `topK` parameter:
```javascript
const results = await retrieveContext(userId, query, 5);  // Return 5 chunks instead of 3
```

### Customize Embeddings

In `rag.js`, implement a better embedding service:
```javascript
// Replace getSimpleEmbedding with:
async function getPythonEmbeddings(text) {
  // Call your Python embedding service
  // or use an API like HuggingFace
}
```

## Advanced Features

### Future Enhancements

1. **OCR Integration**
   - Tesseract.js for image text extraction
   - Google Cloud Vision API

2. **Semantic Search**
   - Advanced similarity metrics
   - Reranking with cross-encoders

3. **Document Summarization**
   - Auto-generate summaries
   - Extractive summaries

4. **Multi-language Support**
   - Translate documents
   - Cross-lingual embeddings

5. **Vector Database**
   - Replace SQLite with Pinecone/Weaviate
   - Scale to millions of documents

## Performance Tips

1. **Batch Upload**: Upload multiple documents at once
2. **Clean Documents**: Remove unnecessary whitespace before uploading
3. **Use RAG Selectively**: Toggle off when not needed
4. **Regular Cleanup**: Delete old documents to free space

## Security Notes

- All documents stored in user-scoped database
- No document sharing between users
- Embeddings stored locally (not sent to external services)
- File size limited to 50MB

## FAQ

**Q: Can I delete a single document?**
A: Yes, use the "Remove" button next to each document in the panel.

**Q: Does RAG work offline?**
A: Yes, all processing happens locally. Gemini API calls are the only external dependency.

**Q: How many documents can I upload?**
A: Limited by available storage. No hard limit implemented.

**Q: Can I export my embeddings?**
A: Currently stored in SQLite. Can be exported via database dump.

**Q: Is my data private?**
A: Yes, all data is stored locally in your database and tied to your user account.

## Support

For issues or feature requests, check the troubleshooting section above or review the relevant source files.

---

**Happy RAG-ing! 🚀**
