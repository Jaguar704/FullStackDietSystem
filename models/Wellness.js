const mongoose = require('mongoose');


const WellnessSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    ref: 'User'
  },
  waterIntake: { type: Number }, // Water Drank Today (liters)
  sleep: { type: Number }, // Sleep Last Night (hours)
  steps: { type: Number }, // Steps Today
  date: {
    type: Date,
    default: Date.now
  }
});

// Index for quick lookups by email and date
WellnessSchema.index({ email: 1, date: -1 });

module.exports = mongoose.model('Wellness', WellnessSchema);