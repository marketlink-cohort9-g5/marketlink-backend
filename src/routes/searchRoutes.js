const express = require('express');
const router = express.Router();
const { searchAndCompare } = require('../controllers/searchController');

// Route: /api/search
router.get('/', searchAndCompare);

module.exports = router;