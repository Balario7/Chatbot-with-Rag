import React, { useRef, useState } from 'react';
import { api } from '../services/api';

export default function DocumentUpload({ onDocumentAdded, onError }) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef(null);

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = [
      'application/pdf',
      'text/plain',
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/gif'
    ];

    if (!allowedTypes.includes(file.type)) {
      onError('❌ Unsupported file type. Allowed: PDF, TXT, JPG, PNG, WEBP, GIF');
      fileInputRef.current.value = '';
      return;
    }

    // Validate file size (50MB)
    if (file.size > 50 * 1024 * 1024) {
      onError('❌ File size exceeds 50MB limit');
      fileInputRef.current.value = '';
      return;
    }

    setUploading(true);
    setProgress(0);

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setProgress(prev => Math.min(prev + 20, 90));
      }, 500);

      const result = await api.uploadDocument(file);

      clearInterval(progressInterval);
      setProgress(100);

      // Show success
      const successMsg = `✅ ${result.document.name} uploaded (${result.document.chunkCount} chunks)`;
      console.log(successMsg);

      // Reset
      setTimeout(() => {
        setUploading(false);
        setProgress(0);
        fileInputRef.current.value = '';
        if (onDocumentAdded) {
          onDocumentAdded(result.document);
        }
      }, 500);
    } catch (error) {
      console.error('Upload error:', error);
      onError(error.message);
      setUploading(false);
      setProgress(0);
      fileInputRef.current.value = '';
    }
  };

  return (
    <div style={{ marginBottom: '15px' }}>
      <input
        ref={fileInputRef}
        type="file"
        onChange={handleFileChange}
        accept=".pdf,.txt,.jpg,.jpeg,.png,.webp,.gif"
        disabled={uploading}
        style={{ display: 'none' }}
      />
      
      <button
        onClick={() => fileInputRef.current?.click()}
        disabled={uploading}
        style={{
          width: '100%',
          padding: '10px 12px',
          backgroundColor: uploading ? '#ccc' : '#4CAF50',
          color: 'white',
          border: 'none',
          borderRadius: '6px',
          cursor: uploading ? 'not-allowed' : 'pointer',
          fontSize: '14px',
          fontWeight: '500',
          transition: 'background-color 0.2s'
        }}
      >
        {uploading ? `📤 Uploading... ${progress}%` : '📤 Upload Document'}
      </button>

      {uploading && (
        <div style={{
          marginTop: '8px',
          height: '4px',
          backgroundColor: '#e0e0e0',
          borderRadius: '2px',
          overflow: 'hidden'
        }}>
          <div style={{
            height: '100%',
            backgroundColor: '#4CAF50',
            width: `${progress}%`,
            transition: 'width 0.2s'
          }} />
        </div>
      )}
    </div>
  );
}
