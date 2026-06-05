import React, { useState, useEffect } from 'react';
import { api } from '../services/api';

export default function DocumentsPanel({ refreshTrigger, onError }) {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expandedDoc, setExpandedDoc] = useState(null);

  useEffect(() => {
    fetchDocuments();
  }, [refreshTrigger]);

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const data = await api.getDocuments();
      setDocuments(data.documents || []);
    } catch (error) {
      console.error('Error fetching documents:', error);
      onError?.(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteDocument = async (docName) => {
    if (!window.confirm(`Delete "${docName}" from RAG? This cannot be undone.`)) {
      return;
    }

    try {
      await api.deleteDocument(docName);
      setDocuments(documents.filter(d => d.name !== docName));
    } catch (error) {
      onError?.(error.message);
    }
  };

  const handleClearAll = async () => {
    if (!window.confirm('Clear ALL documents? This will delete all uploaded RAG data.')) {
      return;
    }

    try {
      await api.clearAllDocuments();
      setDocuments([]);
      setExpandedDoc(null);
    } catch (error) {
      onError?.(error.message);
    }
  };

  return (
    <div style={{
      backgroundColor: '#f9f9f9',
      border: '1px solid #e0e0e0',
      borderRadius: '8px',
      padding: '12px',
      marginTop: '15px'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '12px'
      }}>
        <h4 style={{ margin: 0, fontSize: '14px', fontWeight: '600' }}>
          📚 Documents ({documents.length})
        </h4>
        {documents.length > 0 && (
          <button
            onClick={handleClearAll}
            style={{
              padding: '4px 8px',
              fontSize: '12px',
              backgroundColor: '#ff6b6b',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            🗑️ Clear All
          </button>
        )}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>
          ⏳ Loading documents...
        </div>
      ) : documents.length === 0 ? (
        <div style={{
          padding: '15px',
          textAlign: 'center',
          color: '#999',
          fontSize: '13px'
        }}>
          No documents uploaded yet. <br />
          Upload PDFs, images, or text files to enable RAG.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {documents.map(doc => (
            <div
              key={doc.name}
              style={{
                padding: '10px',
                backgroundColor: 'white',
                border: '1px solid #e0e0e0',
                borderRadius: '6px',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              <div
                onClick={() => setExpandedDoc(expandedDoc === doc.name ? null : doc.name)}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div>
                  <div style={{ fontWeight: '500', fontSize: '13px' }}>
                    📄 {doc.name}
                  </div>
                  <div style={{ fontSize: '12px', color: '#666', marginTop: '2px' }}>
                    {doc.chunks} chunks • {new Date(doc.lastUpdated).toLocaleDateString()}
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteDocument(doc.name);
                  }}
                  style={{
                    padding: '4px 8px',
                    fontSize: '12px',
                    backgroundColor: '#ff9999',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div style={{
        marginTop: '10px',
        padding: '10px',
        backgroundColor: '#e3f2fd',
        borderLeft: '3px solid #2196F3',
        borderRadius: '4px',
        fontSize: '12px',
        color: '#1565c0'
      }}>
        💡 <strong>Tip:</strong> When asking questions, the AI will search your documents first.
      </div>
    </div>
  );
}
