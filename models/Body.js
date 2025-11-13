const mongoose = require('mongoose');


const BodySchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    ref: 'User'
  },
  weight: { type: Number },
  height: { type: Number },
  waist: { type: Number },
  hip: { type: Number },
  chest: { type: Number },
  neck: { type: Number },
  shoulders: { type: Number },
  biceps: { type: Number },
  forearm: { type: Number },
  thigh: { type: Number },
  calf: { type: Number },
  wrist: { type: Number },
  bmi: { type: Number },
  date: {
    type: Date,
    default: Date.now
  }
});

// Index for quick lookups by email
BodySchema.index({ email: 1 });

module.exports = mongoose.model('Body', BodySchema);