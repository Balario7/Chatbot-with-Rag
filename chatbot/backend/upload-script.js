import fs from 'fs';
import path from 'path';

async function upload() {
  // 1. Login
  const loginRes = await fetch('http://localhost:3002/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'test1@example.com', password: 'password123' })
  });
  const { token } = await loginRes.json();
  
  if (!token) {
    console.error('Failed to login');
    return;
  }
  
  // 2. Upload file
  const filePath = 'c:\\Users\\GUGAN\\OneDrive\\Documents\\chat bot with rag\\Chat_bot\\chatbot\\sample_documents\\handbook.txt';
  const fileBuffer = fs.readFileSync(filePath);
  
  // Node 18+ FormData supports Blob
  const blob = new Blob([fileBuffer], { type: 'text/plain' });
  const formData = new FormData();
  formData.append('file', blob, 'handbook.txt');

  const uploadRes = await fetch('http://localhost:3002/api/documents/upload', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` },
    body: formData
  });
  
  const uploadData = await uploadRes.json();
  console.log('Upload Result:', uploadData);
}

upload();
