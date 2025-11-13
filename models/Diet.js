const mongoose = require('mongoose');

const DietSchema = new mongoose.Schema({
  email: { 
    type: String, 
    required: true,
    ref: 'User'
  },
  meals: [{
    name: { 
      type: String,
      required: true 
    },
    calories: { 
      type: Number,
      required: true 
    },
    protein: { 
      type: Number,
      required: true 
    },
    carbs: { 
      type: Number,
      required: true 
    },
    fat: { 
      type: Number,
      required: true 
    },
    time: { 
      type: String,
      required: true 
    }
  }],
  date: { 
    type: Date,
    default: Date.now 
  },
  totalCalories: { 
    type: Number,
    required: true 
  },
  waterIntake: { 
    type: Number,
    default: 0 
  }
});

// Index for quick lookups by email and date
DietSchema.index({ email: 1, date: -1 });

module.exports = mongoose.model('Diet', DietSchema);