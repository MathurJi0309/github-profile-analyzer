const axios = require('axios');

const GITHUB_API_BASE = 'https://api.github.com';

function getHeaders() {
  const headers = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28'
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

const githubClient = axios.create({
  baseURL: GITHUB_API_BASE,
  timeout: 10000
});

/**
 * Fetches profile by the help of the username.
 */
async function fetchUserProfile(username) {
  try {
    const { data } = await githubClient.get(`/users/${username}`, {
      headers: getHeaders()
    });
    return data;
  } catch (err) {
    if (err.response && err.response.status === 404) {
      const notFoundErr = new Error(`GitHub user '${username}' not found`);
      notFoundErr.status = 404;
      throw notFoundErr;
    }
    if (err.response && err.response.status === 403) {
      const rateLimitErr = new Error(
        'GitHub API rate limit exceeded. Add a GITHUB_TOKEN to .env to increase the limit.'
      );
      rateLimitErr.status = 429;
      throw rateLimitErr;
    }
    const genericErr = new Error('Failed to fetch data from GitHub API');
    genericErr.status = 502;
    throw genericErr;
  }
}

/**
 * user to fetch repos proesent with that specific user
 */
async function fetchAllRepos(username) {
  let page = 1;
  const perPage = 100;
  let allRepos = [];

  while (true) {
    const { data } = await githubClient.get(`/users/${username}/repos`, {
      headers: getHeaders(),
      params: { per_page: perPage, page, type: 'owner', sort: 'updated' }
    });

    allRepos = allRepos.concat(data);

    if (data.length < perPage) break;
    page += 1;

    if (page > 10) break;
  }

  return allRepos;
}


function computeInsights(profile, repos) {
  const totalStars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
  const totalForks = repos.reduce((sum, r) => sum + (r.forks_count || 0), 0);

  const activityScore = Math.round(
    profile.public_repos * 2 +
    totalStars * 1 +
    profile.followers * 1.5 +
    totalForks * 0.5
  );

  return {
    totalStars,
    totalForks,
    activityScore
  };
}


async function analyzeProfile(username) {
  const profile = await fetchUserProfile(username);
  const repos = await fetchAllRepos(username);
  const insights = computeInsights(profile, repos);

  return {
    github_id: profile.id,
    username: profile.login,
    full_name: profile.name,
    bio: profile.bio,
    profile_url: profile.html_url,
    company: profile.company,
    email: profile.email,
    public_repos_count: profile.public_repos,
    public_gists_count: profile.public_gists,
    followers_count: profile.followers,
    following_count: profile.following,
    github_created_at: profile.created_at,

    totalStars: insights.totalStars,
    totalForks: insights.totalForks,
    activityScore: insights.activityScore
  };
}

module.exports = {
  fetchUserProfile,
  fetchAllRepos,
  computeInsights,
  analyzeProfile
};
