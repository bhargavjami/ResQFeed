const express = require('express');

const aiController = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/parse-donation', protect, aiController.parseDonation);

module.exports = router;