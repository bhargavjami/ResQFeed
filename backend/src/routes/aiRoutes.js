const express = require('express');

const aiController = require('../controllers/aiController');

const router = express.Router();

router.post('/parse-donation', aiController.parseDonation);

module.exports = router;