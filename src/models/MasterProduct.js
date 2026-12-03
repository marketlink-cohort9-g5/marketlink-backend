const mongoose = require('mongoose');

const masterProductSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true
  },
  brand: {
    type: String,
    required: [true, 'Brand is required'],
    trim: true
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  },
  packSize: {
    type: String,
    required: [true, 'Pack size is required (e.g., Carton of 40)'],
  }
}, { timestamps: true });

module.exports = mongoose.model('MasterProduct', masterProductSchema);