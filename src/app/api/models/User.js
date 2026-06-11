import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, index: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  plan: { type: String, enum: ['free', 'plus', 'pro'], default: 'free' },
  searchesUsed: { type: Number, default: 0 },
  subscriptionDate: { type: Date, default: null },
  lastResetDate: { type: Date, default: Date.now },
});

export default mongoose.models.User || mongoose.model('User', UserSchema);
