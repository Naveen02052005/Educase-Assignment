const {
  analyzeAndStoreProfile,
  getProfileByUsername,
  listProfiles
} = require('../services/profileService');
const { GithubApiError } = require('../services/githubService');


async function analyzeProfile(req, res) {
  const { username } = req.params;
  try {
    const profile = await analyzeAndStoreProfile(username);
    res.status(200).json({ success: true, data: profile });
  } catch (err) {
    if (err instanceof GithubApiError) {
      return res.status(err.statusCode).json({ success: false, message: err.message });
    }
    console.error('[analyzeProfile] error:', err);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
}


async function getAllProfiles(req, res) {
  try {
    const { page = 1, limit = 20, sortBy } = req.query;
    const result = await listProfiles({ page: Number(page), limit: Number(limit), sortBy });
    res.status(200).json({ success: true, ...result });
  } catch (err) {
    console.error('[getAllProfiles] error:', err);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
}

async function getProfile(req, res) {
  const { username } = req.params;
  try {
    const profile = await getProfileByUsername(username);
    if (!profile) {
      return res.status(404).json({
        success: false,
        message: `No stored analysis for "${username}". POST /api/profiles/${username} first.`
      });
    }
    res.status(200).json({ success: true, data: profile });
  } catch (err) {
    console.error('[getProfile] error:', err);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
}

module.exports = { analyzeProfile, getAllProfiles, getProfile };
