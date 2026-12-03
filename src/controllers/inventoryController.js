
  const StoreInventory = require('../models/StoreInventory');

// @desc    Wholesaler adds inventory (price, stock, MOQ)
// @route   POST /api/inventory
exports.addInventory = async (req, res) => {
  try {
    const { wholesalerId, productId, price, stockQuantity, minimumOrderQuantity } = req.body;

    // Check if wholesaler already added this product
    const existingInventory = await StoreInventory.findOne({ wholesalerId, productId });
    if (existingInventory) {
      return res.status(400).json({ message: 'You have already added this product to your inventory. Please update it instead.' });
    }

    const inventory = await StoreInventory.create({
      wholesalerId, productId, price, stockQuantity, minimumOrderQuantity
    });

    res.status(201).json({ success: true, data: inventory });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get all inventory for a specific product (For Search later)
// @route   GET /api/inventory/product/:productId
exports.getInventoryByProduct = async (req, res) => {
  try {
    const inventory = await StoreInventory.find({ productId: req.params.productId }).populate('productId', 'name brand packSize');
    res.status(200).json({ success: true, count: inventory.length, data: inventory });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};