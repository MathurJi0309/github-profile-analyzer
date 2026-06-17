const pool = require('../config/db');


async function saveProfile(data) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const insertSql = `
      INSERT INTO profiles (
        github_id, username, full_name, bio, profile_url,
        company, email,
        public_repos_count, public_gists_count, followers_count, following_count,
        total_stars, total_forks, activity_score, github_created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        github_id = VALUES(github_id),
        full_name = VALUES(full_name),
        bio = VALUES(bio),
        profile_url = VALUES(profile_url),
        company = VALUES(company),
        email = VALUES(email),
        public_repos_count = VALUES(public_repos_count),
        public_gists_count = VALUES(public_gists_count),
        followers_count = VALUES(followers_count),
        following_count = VALUES(following_count),
        total_stars = VALUES(total_stars),
        total_forks = VALUES(total_forks),
        activity_score = VALUES(activity_score),
        github_created_at = VALUES(github_created_at),
        last_updated_at = CURRENT_TIMESTAMP
    `;

    const params = [
      data.github_id, data.username, data.full_name, data.bio, data.profile_url,
      data.company, data.email,
      data.public_repos_count, data.public_gists_count, data.followers_count, data.following_count,
      data.totalStars, data.totalForks, data.activityScore,  new Date(data.github_created_at)
    .toISOString()
    .slice(0, 19)
    .replace('T', ' ')
    ];

    await conn.query(insertSql, params);

    const [[row]] = await conn.query('SELECT id FROM profiles WHERE username = ?', [data.username]);
    const profileId = row.id;

 
    return profileId;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}


async function getAllProfiles({ page = 1, limit = 20, sortBy = 'last_updated_at', order = 'DESC' } = {}) {
  const allowedSortColumns = [
    'followers_count', 'public_repos_count', 'total_stars',
    'activity_score', 'last_updated_at', 'analyzed_at', 'username'
  ];
  const safeSortBy = allowedSortColumns.includes(sortBy) ? sortBy : 'last_updated_at';
  const safeOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

  const offset = (Math.max(page, 1) - 1) * limit;

  const [rows] = await pool.query(
    `SELECT id, username, full_name, profile_url, bio, company, location,
            public_repos_count, followers_count, following_count, total_stars, total_forks,
            activity_score, analyzed_at, last_updated_at
     FROM profiles
     ORDER BY ${safeSortBy} ${safeOrder}
     LIMIT ? OFFSET ?`,
    [Number(limit), Number(offset)]
  );

  const [[{ total }]] = await pool.query('SELECT COUNT(*) as total FROM profiles');

  return {
    data: rows,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}


async function getProfileByUsername(username) {
  const [rows] = await pool.query('SELECT * FROM profiles WHERE username = ?', [username]);

  if (rows.length === 0) return null;

  const profile = rows[0];


  if (typeof profile.top_languages === 'string') {
    try {
      profile.top_languages = JSON.parse(profile.top_languages);
    } catch (_) {
      profile.top_languages = [];
    }
  }



  return profile;
}

async function deleteProfile(username) {
  const [result] = await pool.query('DELETE FROM profiles WHERE username = ?', [username]);
  return result.affectedRows > 0;
}

module.exports = {
  saveProfile,
  getAllProfiles,
  getProfileByUsername,
  deleteProfile
};
