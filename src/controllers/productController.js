   
   const MasterProduct = require('../models/MasterProduct');
const Category = require('../models/Category');

// @desc    Create a master product (Admin)
// @route   POST /api/products
exports.createProduct = async (req, res) => {
  try {
    const { name, brand, category, packSize } = req.body;

    // Check if category exists
    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      return res.status(404).json({ message: 'Category not found' });
    }

    const product = await MasterProduct.create({
      name, brand, category, packSize
    });

    res.status(201).json({ success: true, data: product });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get all products
// @route   GET /api/products
exports.getProducts = async (req, res) => {
  try {
    // populate replaces the category ID with the actual category name
    const products = await MasterProduct.find().populate('category', 'name');
    res.status(200).json({ success: true, count: products.length, data: products });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};