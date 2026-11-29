
 const StoreInventory = require('../models/StoreInventory');
const MasterProduct = require('../models/MasterProduct');

// @desc    Search products and compare prices across wholesalers
// @route   GET /api/search?query=indomie
exports.searchAndCompare = async (req, res) => {
  try {
    const { query } = req.query;

    if (!query) {
      return res.status(400).json({ message: 'Please provide a search query (e.g., ?query=indomie)' });
    }

    // 1. Find all MasterProducts that match the search query (case-insensitive)
    const products = await MasterProduct.find({
      name: { $regex: query, $options: 'i' } // 'i' makes it case-insensitive
    });

    if (products.length === 0) {
      return res.status(404).json({ message: 'No products found matching your search.' });
    }

    // Extract just the IDs of the products found
    const productIds = products.map(product => product._id);

    // 2. Find all inventory records for these products
    // We sort by 'price: 1' (ascending) so the cheapest is first!
    const results = await StoreInventory.find({ 
      productId: { $in: productIds } 
    })
    .populate('productId', 'name brand packSize') // Show product details
    .sort({ price: 1 }); // Sort by price: Cheapest first!

    res.status(200).json({
      success: true,
      count: results.length,
      data: results
    });

  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};