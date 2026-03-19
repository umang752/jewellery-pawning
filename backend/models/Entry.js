const mongoose = require('mongoose');

const EntrySchema = new mongoose.Schema({
  customerName: {
    type: String,
    required: true,
  },
  guardianName: {
    type: String,
    required: true,
  },
  contactDetails: {
    type: String,
    required: true,
  },
  articleName: {
    type: String,
    required: true,
  },
  jewelryWeight: {
    type: Number,
    required: true,
  },
  metalPercentage: {
    type: Number,
    required: true,
  },
  metalType: {
    type: String,
    enum: ['gold', 'silver'],
    default: 'gold'
  },
  amountNeeded: {
    type: Number,
    required: true,
  },
  interestRate: {
    type: Number,
    default: 3,
  },
  status: {
    type: String,
    enum: ['draft', 'published'],
    default: 'published'
  },
  createdAt: {
    type: Date,
    default: Date.now,
  }
});

module.exports = mongoose.model('Entry', EntrySchema);
