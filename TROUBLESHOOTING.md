# 🔧 RAG System - Troubleshooting Guide

Quick solutions to common problems with the RAG system.

## Backend Issues

### ❌ "Cannot find module" Error

**Error**: 
```
Error: Cannot find module 'express-fileupload'
```

**Solution**:
```bash
cd backend
npm install
```

**Details**: New dependencies need to be installed. Run `npm install` in the backend folder to install all required packages.

---

### ❌ "Port 3002 already in use"

**Error**: 
```
Error: listen EADDRINUSE: address already in use :::3002
```

**Solutions**:

**Option 1: Kill existing process**
```bash
# Windows (PowerShell)
Get-Process -Id (Get-NetTCPConnection -LocalPort 3002).OwningProcess | Stop-Process

# Mac/Linux
lsof -i :3002 | grep LISTEN | awk '{print $2}' | xargs kill -9
```

**Option 2: Use different port**
```bash
# Edit .env file
PORT=3003

# Restart backend
npm run dev
```

**Option 3: Check running processes**
```bash
# See what's using port 3002
netstat -ano | findstr :3002  # Windows
lsof -i :3002                 # Mac/Linux
```

---

### ❌ Database Errors

**Error**: 
```
Error: SQLITE_CANTOPEN
```

**Solutions**:
1. Check folder permissions:
   ```bash
   # Ensure write permission in backend folder
   ls -la backend/
   ```

2. Delete corrupted database:
   ```bash
   rm backend/chatbot.db
   npm run dev  # Database will recreate
   ```

3. Check disk space:
   ```bash
   # Ensure at least 1GB free space
   df -h  # Mac/Linux
   ```

---

### ❌ "No such file or directory: rag.js"

**Error**: 
```
Error: Cannot find module './rag.js'
```

**Solution**: Ensure `rag.js` is in the backend root directory:
```bash
ls backend/rag.js  # Should exist
# If not, copy it from the new files
```

---

### ❌ Gemini API Key Issues

**Error**: 
```
Error: API key not found
```

**Solution**:
1. Get API key from: https://ai.google.dev/
2. Add to `.env` file:
   ```
   GEMINI_API_KEY=your_actual_key_here
   ```
3. Restart backend:
   ```bash
   npm run dev
   ```

**Verify**:
```bash
# Check if .env is loaded (should show in console on startup)
# If not, ensure .env file is in backend root directory
```

---

## Frontend Issues

### ❌ "Document upload button not visible"

**Solution**:
1. Clear browser cache:
   ```
   Ctrl+Shift+Delete (Chrome)
   Cmd+Shift+Delete (Mac)
   ```

2. Hard refresh:
   ```
   Ctrl+Shift+R (Chrome/Firefox)
   Cmd+Shift+R (Mac)
   ```

3. Check React imports in ChatApp.jsx:
   ```javascript
   import DocumentUpload from './DocumentUpload';
   import DocumentsPanel from './DocumentsPanel';
   ```

4. Restart frontend dev server:
   ```bash
   cd frontend
   npm run dev
   ```

---

### ❌ "Cannot find module 'DocumentUpload'"

**Error**: 
```
Error: Cannot find module './DocumentUpload'
```

**Solution**: Ensure component files exist:
```bash
ls frontend/src/components/DocumentUpload.jsx
ls frontend/src/components/DocumentsPanel.jsx
```

If missing, copy them from the new files.

---

### ❌ File upload fails silently

**Debug Steps**:
1. Open browser DevTools (F12)
2. Go to Network tab
3. Try uploading file
4. Check request to `/api/documents/upload`
5. Look for error response

**Common Issues**:

**CORS Error**:
```
Access to XMLHttpRequest blocked by CORS
```
- Backend doesn't have CORS enabled
- Check `server.js` has: `app.use(cors());`

**401 Unauthorized**:
- Token not being sent
- Check token in localStorage
- Login again

**400 Bad Request**:
- File type not supported
- Use: PDF, TXT, JPG, PNG, WEBP, GIF
- Check file extension

---

### ❌ Documents panel shows "No documents"

**Causes**:

1. **Documents not uploaded** ✓
   - Try uploading a document first

2. **Backend not responding**
   - Check if backend is running
   - Check console for errors

3. **API endpoint not found**
   - Verify `/api/documents/list` exists in backend
   - Check `routes/documents.js` exists

4. **Token issue**
   - Not logged in properly
   - Try logging in again
   - Check token in browser storage

**Solution**:
```javascript
// Open browser console and test:
fetch('http://localhost:3002/api/documents/list', {
  headers: {
    'Authorization': `Bearer ${localStorage.getItem('token')}`
  }
}).then(r => r.json()).then(console.log)
```

---

## Upload Issues

### ❌ "File type not supported"

**Supported Types**:
- PDF (.pdf)
- Text (.txt)
- Images (.jpg, .jpeg, .png, .webp, .gif)

**Solution**: 
- Check file extension carefully
- If copied from Windows, ensure no hidden extension (like .pdf.txt)
- Rename file with correct extension:
  ```bash
  # Example: rename "document" to "document.pdf"
  mv document document.pdf
  ```

---

### ❌ "File size exceeds 50MB limit"

**Solution**:

1. Compress file:
   ```bash
   # For PDF
   gs -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 \
      -dPDFSETTINGS=/ebook \
      -dNOPAUSE -dQUIET -dBATCH \
      -sOutputFile=compressed.pdf input.pdf
   
   # For images
   convert input.jpg -quality 80 output.jpg
   ```

2. Split large files:
   - Split PDF into smaller chunks
   - Upload as separate documents

3. Increase backend limit:
   ```javascript
   // In server.js:
   app.use(fileUpload({ limits: { fileSize: 100 * 1024 * 1024 } })); // 100MB
   ```

---

### ❌ PDF text extraction fails

**Error**: 
```
Failed to process PDF: [error message]
```

**Solutions**:
1. Ensure PDF is not password protected
2. Try opening PDF in Adobe Reader (verify readability)
3. Try converting to text PDF:
   ```bash
   # Mac
   pdftotext input.pdf output.txt
   
   # Windows - use online converter or PDFtk
   ```
4. If corrupt, try opening and re-saving in Adobe

---

### ❌ No text extracted from image

**Expected Behavior**: Images show filename + message "Please add OCR"

**Why**: OCR not implemented yet

**Solutions**:
1. For now, images are metadata only
2. To extract image text, use online OCR:
   - https://www.onlineocr.net/
   - Copy extracted text
   - Upload as .txt file

3. To implement OCR, add Tesseract.js:
   ```bash
   npm install tesseract.js
   ```

---

## Chat & RAG Issues

### ❌ RAG toggle not visible

**Solution**:
1. Check `ChatApp.jsx` has RAG UI added
2. Look for checkbox in sidebar
3. Hard refresh browser (Ctrl+Shift+R)
4. Check browser console for errors (F12)

---

### ❌ Documents not used in responses

**Debug Checklist**:

1. **Is RAG enabled?**
   - [ ] Check "🔍 Use RAG" checkbox is checked
   - [ ] Checkbox appears in sidebar

2. **Are documents uploaded?**
   - [ ] Documents panel shows list
   - [ ] Not showing "No documents"

3. **Is backend running?**
   - [ ] Terminal shows "Backend running at 3002"
   - [ ] No error messages

4. **Is response mentioning documents?**
   - [ ] Ask question specific to document content
   - [ ] Good example: Upload resume, ask "What are my skills?"

5. **Check API response**:
   ```javascript
   // In browser console:
   // When sending message, check Network tab
   // POST /api/messages/{chatId}
   // Response should have: "ragUsed": true, "ragSources": [...]
   ```

**Solution**: 
- Ensure all conditions above are met
- Try uploading a different document
- Ask more specific questions about document content

---

### ❌ AI Response mentions documents but content is wrong

**Possible Causes**:
1. Text extracted incorrectly from PDF
2. Semantic search returned wrong chunks
3. AI hallucinating or misunderstanding context

**Solutions**:
1. Check extracted text:
   ```
   Delete document
   Upload again
   Check console for extraction logs
   ```

2. Ask clearer questions:
   - Instead of: "Tell me about this"
   - Try: "What are the specific details in section 3?"

3. Upload smaller, focused documents
   - Split multi-topic documents
   - One topic per document

---

## Performance Issues

### ❌ Upload is very slow

**Expected times**:
- First upload: 2-5 seconds (initializing)
- Subsequent: 1-2 seconds (cached)

**If taking longer**:
1. Check file size (should be < 50MB)
2. Check network connection
3. Check backend CPU usage:
   ```bash
   # Mac/Linux
   top
   # Windows Task Manager (Ctrl+Shift+Esc)
   ```
4. Check disk space available

---

### ❌ Chat response is very slow

**Expected**: < 10 seconds for AI response

**If taking longer**:
1. Check Gemini API status:
   - https://status.ai.google.dev/

2. Check network:
   ```bash
   # Test API connection
   curl https://generativelanguage.googleapis.com/
   ```

3. Reduce number of documents (slows search)

4. Reduce chunk count in previous uploads

---

### ❌ Memory usage keeps increasing

**Solution**:
1. Embeddings are cached in memory
2. Clear cache by restarting backend:
   ```bash
   npm run dev  # Stop and restart
   ```

3. For production, use Redis cache:
   ```bash
   npm install redis
   ```

---

## Common Error Messages

| Error | Cause | Solution |
|-------|-------|----------|
| `EADDRINUSE` | Port already in use | Change port or kill process |
| `ENOENT` | File not found | Copy missing files |
| `EACCES` | Permission denied | Check folder permissions |
| `SQLITE_CANTOPEN` | DB locked/corrupted | Delete db, restart |
| `401 Unauthorized` | Token invalid | Login again |
| `CORS` | CORS not enabled | Check `app.use(cors())` |
| `ENOTFOUND` | DNS error | Check network |

---

## Getting Help

### Step-by-step Debugging

1. **Check Console Logs**
   - Backend: Look for red error messages
   - Frontend: F12 > Console tab > Check for errors

2. **Check Network Tab**
   - F12 > Network tab
   - Upload file or send message
   - Check API responses for errors

3. **Verify Files Exist**
   ```bash
   # Backend
   ls backend/rag.js
   ls backend/routes/documents.js
   ls backend/utils/documentProcessor.js
   
   # Frontend
   ls frontend/src/components/DocumentUpload.jsx
   ls frontend/src/components/DocumentsPanel.jsx
   ```

4. **Test API Endpoints Directly**
   ```bash
   # Test backend health
   curl http://localhost:3002/api/health
   
   # Should return: {"status":"ok"}
   ```

### Documentation References

- **Setup Issues**: See [QUICKSTART.md](./QUICKSTART.md)
- **Architecture**: See [RAG_SYSTEM_GUIDE.md](./chatbot/RAG_SYSTEM_GUIDE.md)
- **Files Changed**: See [FILES_CHANGED.md](./FILES_CHANGED.md)

---

## System Requirements

- **Node.js**: v16+ (run `node --version`)
- **npm**: v8+ (run `npm --version`)
- **RAM**: 500MB minimum (1GB+ recommended)
- **Disk**: 1GB free space
- **Internet**: Required for Gemini API calls

**Check Requirements**:
```bash
node --version    # Should be v16 or higher
npm --version     # Should be v8 or higher
df -h             # Check disk space
```

---

## Still Need Help?

1. Re-read the relevant guide
2. Check browser/terminal console for error message
3. Verify all files are copied correctly
4. Restart both servers (backend and frontend)
5. Clear browser cache and refresh
6. Try with a different file
7. Reinstall dependencies: `npm install`

---

**Last Updated**: Current RAG Implementation
**Status**: Actively Maintained ✅

---
