const githubService = require('../services/githubService');
const profileModel = require('../models/profileModel');

/**
 * POST /api/profiles/analyze
 * Body: { "username": "your input which want to pass as a username " }
 * Fetches data from the github and store into the db.
 */
async function analyzeProfile(req, res) {
  try {
    const { username } = req.body;

    if (!username || typeof username !== 'string' || !username.trim()) {
      return res.status(400).json({
        success: false,
        message: 'username is required in the request body'
      });
    }

    const cleanUsername = username.trim();
    const analyzedData = await githubService.analyzeProfile(cleanUsername);
    const profileId = await profileModel.saveProfile(analyzedData);
    const savedProfile = await profileModel.getProfileByUsername(analyzedData.username);

    return res.status(200).json({
      success: true,
      message: `Profile '${analyzedData.username}' analyzed and saved successfully`,
      data: savedProfile
    });
  } catch (err) {
    console.error('analyzeProfile error:', err.message);
    return res.status(err.status || 500).json({
      success: false,
      message: err.message || 'Internal server error'
    });
  }
}

/**
 * GET /api/profiles
 * accept a query like ppage ,limit,sortBy,order
 * Returns all the profile present in db .
 */
async function getAllProfiles(req, res) {
  try {
    const { page = 1, limit = 20, sortBy, order } = req.query;
    const result = await profileModel.getAllProfiles({
      page: Number(page),
      limit: Number(limit),
      sortBy,
      order
    });

    return res.status(200).json({
      success: true,
      ...result
    });
  } catch (err) {
    console.error('getAllProfiles error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch profiles from database'
    });
  }
}

/**
 * GET /api/profiles/:username
 * Returns one profile with its data.
 */
async function getProfileByUsername(req, res) {
  try {
    const { username } = req.params;
    const profile = await profileModel.getProfileByUsername(username);

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: `Profile '${username}' has not been analyzed yet. POST to /api/profiles/analyze first.`
      });
    }

    return res.status(200).json({
      success: true,
      data: profile
    });
  } catch (err) {
    console.error('getProfileByUsername error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch profile from database'
    });
  }
}

/**
 * DELETE /api/profiles/:username
 * if you want to delete any sepcificusername or profile you can use this api.
 */
async function deleteProfile(req, res) {
  try {
    const { username } = req.params;
    const deleted = await profileModel.deleteProfile(username);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: `Profile '${username}' not found`
      });
    }

    return res.status(200).json({
      success: true,
      message: `Profile '${username}' deleted successfully`
    });
  } catch (err) {
    console.error('deleteProfile error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete profile'
    });
  }
}

module.exports = {
  analyzeProfile,
  getAllProfiles,
  getProfileByUsername,
  deleteProfile
};
