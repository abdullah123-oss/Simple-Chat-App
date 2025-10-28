import React, { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { API } from './api/api';
import MessageList from './components/MessageList';
import MessageInput from './components/MessageInput';

const socket = io('http://localhost:3000'); // connect to backend socket

export default function App() {
  const [user, setUser] = useState('');
  const queryClient = useQueryClient();

  // Fetch messages using React Query
  const { data: messages = [], isLoading } = useQuery({
    queryKey: ['messages'],
    queryFn: async () => {
      const res = await API.get('/messages');
      return res.data;
    },
  });

  // Socket listeners
  useEffect(() => {
    socket.on('connect', () => {
      console.log('✅ Connected to socket:', socket.id);
    });

    socket.on('receive_message', (message) => {
      // Update cached messages when new one arrives
      queryClient.setQueryData(['messages'], (old = []) => [...old, message]);
    });

    socket.on('user_joined', (data) => {
      console.log('👋 User joined:', data.user);
    });

    return () => {
      socket.off('receive_message');
      socket.off('user_joined');
      socket.off('connect');
    };
  }, [queryClient]);

  const handleJoin = () => {
    if (user.trim() !== '') {
      socket.emit('join', { user });
    }
  };

  const sendMessage = (messageData) => {
    // messageData can be a string (legacy) or an object with text and fileUrl
    const text = typeof messageData === 'string' ? messageData : messageData.text;
    const fileUrl = typeof messageData === 'object' ? messageData.fileUrl : null;
    
    // Send if there's either text OR a file
    const hasText = text && text.trim() !== '';
    const hasFile = fileUrl && fileUrl !== '';
    
    if (hasText || hasFile) {
      socket.emit('send_message', { 
        user: user || 'Anonymous', 
        text: text || '', // allow empty text if file exists
        fileUrl 
      });
    }
  };

  return (
    <div
      style={{
        maxWidth: 600,
        margin: '0 auto',
        padding: 20, 
        fontFamily: 'Arial',
      }}
    >
      <h2>💬 Realtime Chat App</h2>

      <div style={{ marginBottom: 10 }}>
        <input
          type="text"
          placeholder="Enter your name..."
          value={user}
          onChange={(e) => setUser(e.target.value)}
          style={{ marginRight: 10 }}
        />
        <button onClick={handleJoin}>Join Chat</button>
      </div>

      {isLoading ? (
        <p>Loading messages...</p>
      ) : (
        <MessageList messages={messages} />
      )}

      <MessageInput onSend={sendMessage} />
    </div>
  );
}
