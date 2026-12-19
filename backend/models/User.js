const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  phone: { type: String, trim: true },
  location: { type: String, trim: true },
  college: { type: String, trim: true },
  graduationYear: Number,
  bio: { type: String, maxlength: 500 }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
