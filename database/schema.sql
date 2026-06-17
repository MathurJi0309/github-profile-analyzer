
CREATE DATABASE IF NOT EXISTS github_analyzer
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE github_analyzer;

CREATE TABLE IF NOT EXISTS profiles (
  id                  INT AUTO_INCREMENT PRIMARY KEY,
  github_id           BIGINT NOT NULL,
  username            VARCHAR(255) NOT NULL UNIQUE,
  full_name           VARCHAR(255),
  bio                 TEXT,
  profile_url         VARCHAR(512),
  company             VARCHAR(255),
  email               VARCHAR(255),
  public_repos_count  INT DEFAULT 0,
  public_gists_count  INT DEFAULT 0,
  followers_count     INT DEFAULT 0,
  following_count     INT DEFAULT 0,
  total_stars         INT DEFAULT 0,
  total_forks         INT DEFAULT 0,
  activity_score      INT DEFAULT 0, 

  github_created_at   DATETIME,            
  analyzed_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,  -- first time we analyzed this user
  last_updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_username (username),
  INDEX idx_followers (followers_count),
  INDEX idx_total_stars (total_stars)
) ENGINE=InnoDB;

