const { pool } = require('../config/db');
const { fetchUserProfile, fetchUserRepos } = require('./githubService');
const { buildInsights } = require('../utils/insights');


async function analyzeAndStoreProfile(username) {
  const profile = await fetchUserProfile(username);
  const repos = await fetchUserRepos(username);
  const insights = buildInsights(profile, repos);

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [existing] = await connection.query(
      'SELECT id FROM profiles WHERE username = ?',
      [profile.login]
    );

    let profileId;

    const commonValues = [
      profile.name,
      profile.avatar_url,
      profile.bio,
      profile.company,
      profile.location,
      profile.blog,
      profile.email,
      profile.twitter_username,
      profile.html_url,
      profile.public_repos,
      profile.public_gists,
      profile.followers,
      profile.following,
      insights.total_stars,
      insights.total_forks,
      insights.avg_stars_per_repo,
      insights.most_used_language,
      JSON.stringify(insights.language_breakdown),
      insights.account_created_at,
      insights.account_age_days,
      insights.is_active_recently
    ];

    if (existing.length > 0) {
      profileId = existing[0].id;
      await connection.query(
        `UPDATE profiles SET
           name = ?, avatar_url = ?, bio = ?, company = ?, location = ?, blog = ?,
           email = ?, twitter_username = ?, github_profile_url = ?,
           public_repos = ?, public_gists = ?, followers = ?, following = ?,
           total_stars = ?, total_forks = ?, avg_stars_per_repo = ?,
           most_used_language = ?, language_breakdown = ?,
           account_created_at = ?, account_age_days = ?, is_active_recently = ?,
           last_analyzed_at = NOW()
         WHERE id = ?`,
        [...commonValues, profileId]
      );
      await connection.query('DELETE FROM profile_top_repos WHERE profile_id = ?', [
        profileId
      ]);
    } else {
      const [result] = await connection.query(
        `INSERT INTO profiles
           (username, name, avatar_url, bio, company, location, blog, email,
            twitter_username, github_profile_url, public_repos, public_gists,
            followers, following, total_stars, total_forks, avg_stars_per_repo,
            most_used_language, language_breakdown, account_created_at,
            account_age_days, is_active_recently, last_analyzed_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
        [profile.login, ...commonValues]
      );
      profileId = result.insertId;
    }

    for (const repo of insights.top_repos) {
      await connection.query(
        `INSERT INTO profile_top_repos
           (profile_id, repo_name, repo_url, description, stars, forks, language)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          profileId,
          repo.repo_name,
          repo.repo_url,
          repo.description,
          repo.stars,
          repo.forks,
          repo.language
        ]
      );
    }

    await connection.commit();
    return getProfileByUsername(profile.login);
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

async function getProfileByUsername(username) {
  const [rows] = await pool.query('SELECT * FROM profiles WHERE username = ?', [
    username
  ]);
  if (rows.length === 0) return null;

  const profile = rows[0];
  const [topRepos] = await pool.query(
    'SELECT repo_name, repo_url, description, stars, forks, language FROM profile_top_repos WHERE profile_id = ? ORDER BY stars DESC',
    [profile.id]
  );

  return { ...profile, top_repos: topRepos };
}

async function listProfiles({ page = 1, limit = 20, sortBy = 'last_analyzed_at' }) {
  const allowedSort = new Set([
    'last_analyzed_at',
    'followers',
    'public_repos',
    'total_stars',
    'created_at'
  ]);
  const sortColumn = allowedSort.has(sortBy) ? sortBy : 'last_analyzed_at';
  const offset = (page - 1) * limit;

  const [rows] = await pool.query(
    `SELECT id, username, name, avatar_url, bio, company, location,
            public_repos, followers, following, total_stars, total_forks,
            most_used_language, account_age_days, last_analyzed_at
     FROM profiles
     ORDER BY ${sortColumn} DESC
     LIMIT ? OFFSET ?`,
    [Number(limit), Number(offset)]
  );

  const [[{ count }]] = await pool.query('SELECT COUNT(*) as count FROM profiles');

  return {
    data: rows,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total: count,
      totalPages: Math.ceil(count / limit)
    }
  };
}

module.exports = { analyzeAndStoreProfile, getProfileByUsername, listProfiles };
