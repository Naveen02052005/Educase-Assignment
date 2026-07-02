const axios = require('axios');
require('dotenv').config();

const GITHUB_API_BASE = 'https://api.github.com';

const githubClient = axios.create({
  baseURL: GITHUB_API_BASE,
  headers: {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    ...(process.env.GITHUB_TOKEN
      ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
      : {})
  },
  timeout: 10000
});

class GithubApiError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.name = 'GithubApiError';
    this.statusCode = statusCode;
  }
}


async function fetchUserProfile(username) {
  try {
    const { data } = await githubClient.get(`/users/${username}`);
    return data;
  } catch (err) {
    if (err.response?.status === 404) {
      throw new GithubApiError(`GitHub user "${username}" not found`, 404);
    }
    if (err.response?.status === 403) {
      throw new GithubApiError(
        'GitHub API rate limit exceeded. Add a GITHUB_TOKEN to .env to raise the limit.',
        403
      );
    }
    throw new GithubApiError(err.message, err.response?.status || 500);
  }
}


async function fetchUserRepos(username) {
  let page = 1;
  const perPage = 100;
  const allRepos = [];

  while (true) {
    let data;
    try {
      const response = await githubClient.get(`/users/${username}/repos`, {
        params: { per_page: perPage, page, sort: 'updated', type: 'owner' }
      });
      data = response.data;
    } catch (err) {
      if (err.response?.status === 403) {
        throw new GithubApiError(
          'GitHub API rate limit exceeded. Add a GITHUB_TOKEN to .env to raise the limit.',
          403
        );
      }
      throw new GithubApiError(err.message, err.response?.status || 500);
    }

    allRepos.push(...data);

    if (data.length < perPage) break;
    page += 1;

    if (page > 20) break;
  }

  return allRepos;
}

module.exports = { fetchUserProfile, fetchUserRepos, GithubApiError };
