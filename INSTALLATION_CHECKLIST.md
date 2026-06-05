# ✅ RAG Installation Checklist

Complete this checklist to ensure your RAG system is properly installed and working.

## Phase 1: Backend Setup

### Dependencies
- [ ] Ran `npm install` in backend folder
- [ ] No error messages during installation
- [ ] All new packages installed:
  - [ ] express-fileupload
  - [ ] pdf-parse
  - [ ] sharp
  - [ ] chromadb
  - [ ] sentence-transformers

### Files
- [ ] `backend/rag.js` exists
- [ ] `backend/utils/documentProcessor.js` exists
- [ ] `backend/routes/documents.js` exists
- [ ] `backend/embedding_server.py` exists (optional)
- [ ] `backend/package.json` updated with new dependencies

### Database
- [ ] `backend/db.js` updated with document_chunks table
- [ ] Database file created (chatbot.db)
- [ ] No migration errors in console

### Configuration
- [ ] `.env` file has GEMINI_API_KEY set
- [ ] `.env` file has JWT_SECRET set
- [ ] All required env variables present

### Routes
- [ ] `backend/server.js` imports documents router
- [ ] Route registered: `app.use('/api/documents', documentsRouter)`

## Phase 2: Frontend Setup

### Components
- [ ] `frontend/src/components/DocumentUpload.jsx` exists
- [ ] `frontend/src/components/DocumentsPanel.jsx` exists
- [ ] Files have correct imports and syntax

### ChatApp Integration
- [ ] `frontend/src/components/ChatApp.jsx` imports DocumentUpload
- [ ] `frontend/src/components/ChatApp.jsx` imports DocumentsPanel
- [ ] Upload component visible in sidebar after changes

### API Service
- [ ] `frontend/src/services/api.js` has uploadDocument method
- [ ] `frontend/src/services/api.js` has getDocuments method
- [ ] `frontend/src/services/api.js` has deleteDocument method
- [ ] `frontend/src/services/api.js` has clearAllDocuments method
- [ ] sendMessage accepts useRag parameter

## Phase 3: Server Testing

### Backend Server
- [ ] Run: `cd backend && npm run dev`
- [ ] Server starts without errors
- [ ] Output shows: `✅ Backend running at http://localhost:3002`
- [ ] Health endpoint works: `curl http://localhost:3002/api/health`

### Frontend Server
- [ ] Run: `cd frontend && npm run dev` (in new terminal)
- [ ] Frontend builds without errors
- [ ] Available at: `http://localhost:5173/`

### Both Servers Running
- [ ] Backend terminal shows "running at http://localhost:3002"
- [ ] Frontend terminal shows "ready in XXX ms"
- [ ] No console errors in either terminal

## Phase 4: Authentication Test

### Login Flow
- [ ] Open `http://localhost:5173/` in browser
- [ ] Login with your account (or create new)
- [ ] Successfully logged in to chatbot

### Sidebar
- [ ] Left sidebar visible with "New Chat" button
- [ ] NEW: "📤 Upload Document" button visible below "New Chat"
- [ ] NEW: "🔍 Use RAG" toggle checkbox visible
- [ ] NEW: "📚 Documents" panel visible with "No documents uploaded yet" message

## Phase 5: File Upload Test

### Upload PDFs
- [ ] Click "📤 Upload Document" button
- [ ] Select a PDF file from your computer
- [ ] File uploads successfully
- [ ] Progress bar shows during upload
- [ ] Success message: `✅ {filename} uploaded ({chunks} chunks)`
- [ ] Document appears in Documents panel with chunk count

### Upload Text File
- [ ] Click "📤 Upload Document" again
- [ ] Select a `.txt` file
- [ ] Successfully uploads
- [ ] Appears in Documents panel

### Upload Image (Optional)
- [ ] Click "📤 Upload Document"
- [ ] Select an image file (jpg, png, webp, gif)
- [ ] Successfully uploads
- [ ] Appears in Documents panel

### Upload Validation
- [ ] Try to upload unsupported file type (e.g., .doc)
- [ ] Error message appears: "Unsupported file type"
- [ ] Try to upload file > 50MB
- [ ] Error message appears: "File size exceeds 50MB limit"

## Phase 6: Document Management Test

### View Documents
- [ ] Documents panel shows list of uploaded files
- [ ] Each document shows: name, chunk count, upload date
- [ ] Document count indicator shows correct number

### Delete Document
- [ ] Click "Remove" button next to a document
- [ ] Confirmation dialog appears
- [ ] After confirming: document disappears from list
- [ ] List updates in real-time

### Clear All Documents
- [ ] Click "🗑️ Clear All" button (appears when documents exist)
- [ ] Confirmation dialog: "Clear ALL documents?"
- [ ] After confirming: all documents removed
- [ ] "No documents uploaded yet" message reappears

## Phase 7: RAG Chat Test

### Enable RAG
- [ ] Check "🔍 Use RAG" toggle checkbox
- [ ] Checkbox remains checked
- [ ] New Chat button works

### Create Chat with RAG
- [ ] Click "New Chat"
- [ ] Start a new conversation
- [ ] Type a question related to your uploaded document
- [ ] Example: If you uploaded a resume, ask "What are my skills?"
- [ ] Click Send button

### RAG Response
- [ ] AI generates response
- [ ] Response should reference content from your document
- [ ] Response quality indicates RAG is working
- [ ] No errors in browser console

### Disable RAG
- [ ] Uncheck "🔍 Use RAG" toggle
- [ ] Ask the same question
- [ ] Response differs (no document context)
- [ ] Response based on general knowledge only

## Phase 8: Error Handling

### Connection Errors
- [ ] Stop backend server
- [ ] Try to upload file
- [ ] Error message appears (not crash)
- [ ] Restart backend, error clears

### Empty File
- [ ] Try to upload blank text file
- [ ] Error message: "No text content extracted"

### Large File
- [ ] Try to upload 50MB+ file
- [ ] Error message: "File size exceeds limit"

### Wrong File Type
- [ ] Try to upload .exe or .zip
- [ ] Error message: "Unsupported file type"

## Phase 9: API Endpoint Test (Optional)

### Test Upload Endpoint
```bash
curl -X POST http://localhost:3002/api/documents/upload \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "file=@yourfile.pdf"
```
- [ ] Returns success with chunk count

### Test List Endpoint
```bash
curl http://localhost:3002/api/documents/list \
  -H "Authorization: Bearer YOUR_TOKEN"
```
- [ ] Returns list of uploaded documents

### Test Message Endpoint
```bash
curl -X POST http://localhost:3002/api/messages/CHAT_ID \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"content": "question", "useRag": true}'
```
- [ ] Returns response with ragUsed and ragSources

## Phase 10: Documentation Review

- [ ] Read [QUICKSTART.md](./QUICKSTART.md)
- [ ] Read [RAG_SYSTEM_GUIDE.md](./chatbot/RAG_SYSTEM_GUIDE.md)
- [ ] Read [FILES_CHANGED.md](./FILES_CHANGED.md)
- [ ] Understand system architecture
- [ ] Know how to customize if needed

## 🎉 Final Verification

### All Systems Go
- [ ] Backend running without errors
- [ ] Frontend running without errors
- [ ] Can log in successfully
- [ ] Can upload documents
- [ ] Can see documents in panel
- [ ] Can ask questions with RAG enabled
- [ ] Responses use document context
- [ ] No console errors in browser/terminal

### Performance Check
- [ ] Document upload < 5 seconds
- [ ] Chat response < 10 seconds
- [ ] No memory leaks or crashes
- [ ] Sidebar responsive and smooth

### Browser Compatibility
- [ ] Tested in Chrome (recommended)
- [ ] Tested in Firefox (recommended)
- [ ] Tested in Safari (if available)
- [ ] Tested on mobile (responsive)

## 📋 Troubleshooting Reference

If any checks fail, refer to:
1. **[QUICKSTART.md](./QUICKSTART.md)** - Quick setup guide with troubleshooting
2. **[RAG_SYSTEM_GUIDE.md](./chatbot/RAG_SYSTEM_GUIDE.md)** - Comprehensive guide with FAQ
3. **Backend Console** - Check for error messages
4. **Browser Console** - Check for JavaScript errors (F12 > Console)

---

## ✅ Completion Status

- **Total Checks**: 85+
- **Completed**: ____ / 85
- **Remaining**: ____ / 85

### Status Badges

- 🟢 **All Green** (0-5 failures) → System working perfectly
- 🟡 **Some Issues** (6-15 failures) → Minor fixes needed, refer to troubleshooting
- 🔴 **Critical** (16+ failures) → Major setup issues, reinstall recommended

---

**Date Completed**: _______________
**Installation Status**: ✅ Ready / ⚠️ Needs Fix / ❌ Failed

---

Generated: Complete RAG System
