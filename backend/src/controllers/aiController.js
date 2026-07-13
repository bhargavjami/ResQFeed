const catchAsync = require('../utils/catchAsync');
const aiService = require('../services/aiService');

exports.parseDonation = catchAsync(async (req, res) => {
  const { text } = req.body;

  const result = await aiService.parseDonation(text);

  res.status(200).json({
    success: true,
    data: result,
  });
});