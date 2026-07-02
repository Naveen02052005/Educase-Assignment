

function computeAccountAgeDays(createdAt) {
  const created = new Date(createdAt);
  const now = new Date();
  return Math.floor((now - created) / (1000 * 60 * 60 * 24));
}


function toMysqlDatetime(isoString) {
  if (!isoString) return null;
  return new Date(isoString).toISOString().slice(0, 19).replace('T', ' ');
}

function computeLanguageBreakdown(repos) {
  const counts = {};
  for (const repo of repos) {
    if (!repo.language) continue;
    counts[repo.language] = (counts[repo.language] || 0) + 1;
  }
  return counts;
}

function computeMostUsedLanguage(languageBreakdown) {
  const entries = Object.entries(languageBreakdown);
  if (entries.length === 0) return null;
  entries.sort((a, b) => b[1] - a[1]);
  return entries[0][0];
}

function computeStarsAndForks(repos) {
  const totalStars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
  const totalForks = repos.reduce((sum, r) => sum + (r.forks_count || 0), 0);
  return { totalStars, totalForks };
}

function computeTopRepos(repos, limit = 5) {
  return [...repos]
    .sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0))
    .slice(0, limit)
    .map((r) => ({
      repo_name: r.name,
      repo_url: r.html_url,
      description: r.description,
      stars: r.stargazers_count || 0,
      forks: r.forks_count || 0,
      language: r.language
    }));
}

function isActiveRecently(repos, withinDays = 90) {
  const cutoff = Date.now() - withinDays * 24 * 60 * 60 * 1000;
  return repos.some((r) => new Date(r.pushed_at).getTime() > cutoff);
}


function buildInsights(profile, repos) {
  const { totalStars, totalForks } = computeStarsAndForks(repos);
  const languageBreakdown = computeLanguageBreakdown(repos);
  const avgStarsPerRepo = repos.length > 0 ? totalStars / repos.length : 0;

  return {
    total_stars: totalStars,
    total_forks: totalForks,
    avg_stars_per_repo: Number(avgStarsPerRepo.toFixed(2)),
    most_used_language: computeMostUsedLanguage(languageBreakdown),
    language_breakdown: languageBreakdown,
    account_created_at: toMysqlDatetime(profile.created_at),
    account_age_days: computeAccountAgeDays(profile.created_at),
    is_active_recently: isActiveRecently(repos),
    top_repos: computeTopRepos(repos)
  };
}

module.exports = { buildInsights };
