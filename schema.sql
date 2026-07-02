-- GitHub Profile Analyzer - Database Schema
-- Run this once against your MySQL server to create the database and tables.
-- (The app also auto-creates these tables on startup if they don't exist.)

CREATE DATABASE IF NOT EXISTS github_analyzer
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE github_analyzer;

CREATE TABLE IF NOT EXISTS profiles (
  id                      INT AUTO_INCREMENT PRIMARY KEY,
  username                VARCHAR(255) NOT NULL UNIQUE,
  name                    VARCHAR(255),
  avatar_url              VARCHAR(500),
  bio                     TEXT,
  company                 VARCHAR(255),
  location                VARCHAR(255),
  blog                    VARCHAR(500),
  email                   VARCHAR(255),
  twitter_username        VARCHAR(255),
  github_profile_url      VARCHAR(500),

  public_repos            INT DEFAULT 0,
  public_gists            INT DEFAULT 0,
  followers               INT DEFAULT 0,
  following               INT DEFAULT 0,

  total_stars             INT DEFAULT 0,
  total_forks             INT DEFAULT 0,
  avg_stars_per_repo       DECIMAL(10,2) DEFAULT 0,
  most_used_language      VARCHAR(100),
  language_breakdown      JSON,
  account_created_at      DATETIME,
  account_age_days        INT DEFAULT 0,
  is_active_recently      BOOLEAN DEFAULT FALSE,

  last_analyzed_at        DATETIME DEFAULT CURRENT_TIMESTAMP,
  created_at              DATETIME DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_username (username),
  INDEX idx_followers (followers),
  INDEX idx_total_stars (total_stars)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS profile_top_repos (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  profile_id   INT NOT NULL,
  repo_name    VARCHAR(255) NOT NULL,
  repo_url     VARCHAR(500),
  description  TEXT,
  stars        INT DEFAULT 0,
  forks        INT DEFAULT 0,
  language     VARCHAR(100),

  FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
  INDEX idx_profile_id (profile_id)
) ENGINE=InnoDB;
