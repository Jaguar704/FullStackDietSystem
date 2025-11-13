const mongoose = require('mongoose');

const exerciseSchema = new mongoose.Schema({
  name: { type: String, required: true },
  sets: { type: Number, default: 0 },
  reps: { type: Number, default: 0 },
  weight: { type: Number, default: 0 },
  duration: { type: Number, default: 0 }
});

const workoutSchema = new mongoose.Schema({
  email: { type: String, required: true },
  exercises: { type: [exerciseSchema], required: true },
  totalDuration: { type: Number, default: 0 },
  caloriesBurned: { type: Number, default: 0 },
  date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Workout', workoutSchema);
