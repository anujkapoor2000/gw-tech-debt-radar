# GW Tech Debt Radar
### NTT DATA — Guidewire AMS Accelerator

AI-powered Gosu code intelligence for Guidewire AMS teams. Scans PolicyCenter, BillingCenter and ClaimCenter Gosu files for anti-patterns, security issues and GW Cloud upgrade blockers — then generates JIRA-ready remediation tickets.

---

## Quick Start (3 minutes)

**Requires:** Node.js 18+ ([nodejs.org](https://nodejs.org))

```bash
npm install
npm start
# Open http://localhost:3000
```

---

## Deploy to Vercel (free, live URL in 5 minutes)

### Option A — GitHub + Vercel Dashboard

```bash
# 1. Push to GitHub
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/gw-tech-debt-radar.git
git push -u origin main
```

Then:
1. Go to [vercel.com](https://vercel.com) — sign up free
2. Click **Add New Project** → import your repo
3. Vercel auto-detects React — click **Deploy**
4. Live at `https://gw-tech-debt-radar.vercel.app`
5. Every `git push` auto-deploys — zero maintenance

### Option B — Vercel CLI (60 seconds)

```bash
npm install -g vercel
vercel
# Follow prompts — done
```

### Option C — Netlify drag-and-drop

```bash
npm run build
# Drag the /build folder to app.netlify.com/drop
```

---

## Project Structure

```
gw-tech-debt-radar/
├── src/
│   ├── data.js    ← All scan data + getScanResult() — EDIT THIS
│   ├── App.js     ← Main UI
│   └── index.js   ← Entry point
├── public/
│   └── index.html
└── package.json
```

---

## Production Roadmap

### Phase 1 — PoC (now, running on Vercel)
Static scan results in `src/data.js`. Demonstrates the full UI and workflow.
No backend. Deploy in minutes.

### Phase 2 — Live Claude API (Week 1-2)

Replace `getScanResult()` in `src/data.js` with a real Claude API call:

```javascript
// src/data.js — replace getScanResult() with this:
export async function getScanResult(fileId) {
  const gosuCode = await fetchGosuFile(fileId); // fetch from your git repo

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 2000,
      system: `You are a Guidewire AMS tech debt expert. Analyse the Gosu code and return ONLY valid JSON with keys: riskLevel, riskScore, debtHours, headline, findings, remediationPlan, jiraTickets, metrics.`,
      messages: [{ role: 'user', content: gosuCode }],
    }),
  });
  const data = await response.json();
  return JSON.parse(data.content[0].text);
}
```

Add `REACT_APP_ANTHROPIC_KEY` as an environment variable in your Vercel dashboard.

### Phase 3 — Git Integration (Week 3-4)

Connect to your GW Cloud config repository so the file list is dynamic:

```javascript
// Fetch real Gosu files from GitHub API
const files = await fetch(
  'https://api.github.com/repos/YOUR_ORG/gw-config/contents/modules',
  { headers: { Authorization: 'Bearer ' + process.env.REACT_APP_GITHUB_TOKEN } }
).then(r => r.json());
```

### Phase 4 — SonarQube + JIRA Integration (Week 5-6)

```javascript
// Auto-push JIRA tickets on scan completion
await fetch('https://YOUR_JIRA.atlassian.net/rest/api/3/issue', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ' + process.env.REACT_APP_JIRA_TOKEN,
  },
  body: JSON.stringify({
    fields: {
      project: { key: 'GW' },
      summary: ticket.summary,
      description: ticket.ac,
      issuetype: { name: ticket.type },
      priority: { name: ticket.priority },
    },
  }),
});
```

### Phase 5 — CI/CD Trigger (Week 7-8)

Add a GitHub Action that runs the scan on every PR to your GW config repo:

```yaml
# .github/workflows/debt-scan.yml
name: Tech Debt Scan
on: [pull_request]
jobs:
  scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Run Tech Debt Radar
        run: node scripts/scan.js
        env:
          ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
          JIRA_TOKEN: ${{ secrets.JIRA_TOKEN }}
```

---

## Adding More GW Files to Scan

Add entries to `FILES` in `src/data.js`:

```javascript
export var FILES = [
  { id: 'PC-001', file: 'PolicyValidationPlugin.gs', module: 'PolicyCenter', category: 'Validation' },
  // Add your files here:
  { id: 'PC-004', file: 'RatingEngine.gs',           module: 'PolicyCenter', category: 'Rating'     },
  { id: 'BC-003', file: 'InvoiceService.gs',          module: 'BillingCenter', category: 'Invoice'  },
];
```

For Phase 1, also add a matching entry in `STATIC_RESULTS`.
For Phase 2+, `getScanResult()` calls Claude dynamically so no static data needed.

---

## NTT DATA — Guidewire AMS Accelerators 2025
