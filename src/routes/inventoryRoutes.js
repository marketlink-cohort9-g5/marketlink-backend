const express = require('express');
const router = express.Router();
const { addInventory, getInventoryByProduct } = require('../controllers/inventoryController');

router.post('/', addInventory);
router.get('/product/:productId', getInventoryByProduct);

module.exports = router;