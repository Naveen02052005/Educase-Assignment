const express = require('express');
const {
  analyzeProfile,
  getAllProfiles,
  getProfile
} = require('../controllers/profileController');

const router = express.Router();

router.get('/', getAllProfiles);
router.post('/:username', analyzeProfile);
router.get('/:username', getProfile);

module.exports = router;
