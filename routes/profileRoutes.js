const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profileController');

router.post('/analyze', profileController.analyzeProfile);
router.get('/', profileController.getAllProfiles);
router.get('/:username', profileController.getProfileByUsername);
router.delete('/:username', profileController.deleteProfile);

module.exports = router;
