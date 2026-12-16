// The public HTTPS address of the backend API, with no trailing slash.
// Examples: "https://api.example.com" or "http://127.0.0.1:8000" while testing locally.
// Leave it empty to show only the bundled list in data/portfolio.json.
// hideProjects: slugs of projects not to list under Projects because the page already
// features them elsewhere (SyncHela has its own Work section).
window.PORTFOLIO_CONFIG = {
  apiBase: "https://server.tail24046f.ts.net",
  hideProjects: ["synchela"]
};
