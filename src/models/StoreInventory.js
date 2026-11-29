const mongoose = require('mongoose');

const storeInventorySchema = new mongoose.Schema({
  wholesalerId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    // Note: We will link this to the User model later when Auth is ready
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MasterProduct',
    required: true
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: 0
  },
  stockQuantity: {
    type: Number,
    required: [true, 'Stock quantity is required'],
    min: 0
  },
  minimumOrderQuantity: {
    type: Number,
    required: [true, 'MOQ is required'],
    min: 1,
    default: 1
  }
}, { timestamps: true });

// Ensure a wholesaler can only have one inventory record per product
storeInventorySchema.index({ wholesalerId: 1, productId: 1 }, { unique: true });

module.exports = mongoose.model('StoreInventory', storeInventorySchema);