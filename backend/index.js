require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');

const Message = require('./models/Message');
const messagesRouter = require('./routes/messages');

const app = express();
app.use(cors());
app.use(express.json());

// REST API routes
app.use('/api/messages', messagesRouter);

// File upload route
const uploadRouter = require("./routes/upload");
app.use("/api/upload", uploadRouter);

// Serve static uploads folder
app.use("/uploads", express.static("uploads"));

// Connect to MongoDB
const MONGO_URI = process.env.MONGO_URI;
mongoose.connect(MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ MongoDB connected'))
.catch(err => console.error('❌ MongoDB connection error:', err));

// Create HTTP server and attach Socket.IO
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' } // 
});

io.on('connection', (socket) => {
  console.log('🔗 socket connected:', socket.id);

  socket.on('join', ({ user }) => {
    socket.data.user = user || 'Anonymous'; // store on socket
    console.log(`${socket.id} joined as ${socket.data.user}`);
    // broadcast join to others if you want:
    socket.broadcast.emit('user_joined', { user: socket.data.user });
  });

  // Listen for send_message from client
  // Expect data: { user, text } or simple string (we will handle both)
  socket.on('send_message', async (payload) => {
    try {
      // Normalize payload
      let user, text, fileUrl;
      if (typeof payload === 'string') {
        user = socket.data.user || 'Anonymous';
        text = payload;
        fileUrl = null;
      } else {
        user = payload.user || socket.data.user || 'Anonymous';
        text = payload.text;
        fileUrl = payload.fileUrl || null;
      }

      // Allow message if there's either text OR a file
      const hasText = !!text && text.trim() !== '';
      const hasFile = !!fileUrl && fileUrl !== '';
      if (!hasText && !hasFile) return;

      // Save to DB
      const message = await Message.create({ user, text: text || '', fileUrl });
      console.log('📩 message saved', { user, hasText, hasFile, fileUrl });

      // Emit the saved message (with _id and createdAt) to all clients
      io.emit('receive_message', message);
    } catch (err) {
      console.error('Error saving message:', err);
      socket.emit('error_message', { error: 'Could not save message' });
    }
  });

  socket.on('disconnect', () => {
    console.log('🔌 socket disconnected:', socket.id);
    // broadcast leave if needed:
    // socket.broadcast.emit('user_left', { user: socket.data.user });
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
