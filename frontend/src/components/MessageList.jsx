import React, { useEffect, useRef } from 'react';

export default function MessageList({ messages }) {
  const scrollRef = useRef();

  useEffect(() => {
    // Auto-scroll to the bottom whenever a new message arrives
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div
      ref={scrollRef}
      style={{
        border: '1px solid #ccc',
        height: '300px',
        padding: 10,
        overflowY: 'auto',
        marginBottom: 10,
        backgroundColor: '#fafafa',
      }}
    >
      {messages.map((msg) => (
        <div key={msg._id} style={{ marginBottom: 10 }}>
          <strong>{msg.user}</strong>

          {/* 🟢 TEXT MESSAGE */}
          {msg.text && <div>{msg.text}</div>}

          {/* 🟢 MEDIA MESSAGE (NEW) */}
          {msg.fileUrl && (
            <div style={{ marginTop: 5 }}>
              {/* If the file is an image, show it directly */}
              {msg.fileUrl.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                <img
                  src={msg.fileUrl}
                  alt="uploaded"
                  style={{
                    maxWidth: '200px',
                    borderRadius: '8px',
                    display: 'block',
                    marginTop: '5px',
                  }}
                />
              ) : (
                // Otherwise show download link
                <a
                  href={msg.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    textDecoration: 'none',
                    color: '#007bff',
                  }}
                >
                  📎 Download File
                </a>
              )}
            </div>
          )}

          {/* 🕒 Timestamp */}
          <small style={{ color: '#666' }}>
            {new Date(msg.createdAt).toLocaleTimeString()}
          </small>
        </div>
      ))}
    </div>
  );
}
