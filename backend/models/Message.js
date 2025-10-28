const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
  user: { type: String, default: 'Anonymous' },
  // Allow empty text for file-only messages
  text: { type: String, required: false, default: '' },
  fileUrl: { type: String }, 
  createdAt: { type: Date, default: Date.now }
});


module.exports = mongoose.model('Message', MessageSchema);
