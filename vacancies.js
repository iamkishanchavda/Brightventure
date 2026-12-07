const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbz8B8Y88-oOmwk6Hx-O50wuDEYk6wApp44RBhY4kA3PuAMUTiEjmoGX0pj07naM-nWz/exec";
const VACANCY_SHEET_ID = '1jDd4EfSKluTmIKxbb68LQYzCje1gQZ3bdjs_MTWwR6k';
const VACANCY_CSV_URL = `https://docs.google.com/spreadsheets/d/${VACANCY_SHEET_ID}/gviz/tq?tqx=out:csv`;

document.addEventListener("DOMContentLoaded", function () {
  const grid = document.getElementById('jobsGrid');
  const countEl = document.getElementById('resultCount');
  const searchEl = document.getElementById('jobSearch');
  const catEl = document.getElementById('jobCategory');

  if (!grid) return;

  fetch(VACANCY_CSV_URL)
    .then(res => res.text())
    .then(csv => {
      const jobs = parseSimpleCSV(csv);
      if (!jobs.length) {
        countEl.textContent = "No open positions found.";
        grid.innerHTML = "<p>Please check back later.</p>";
        return;
      }
      
      countEl.textContent = `Showing ${jobs.length} openings`;
      grid.innerHTML = jobs.map(j => `
        <div class="job-card">
          <div>
            <h3>${j.title || 'Open Position'}</h3>
            <div class="job-meta">
              <span>📍 ${j.location || 'Jamnagar'}</span> | 
              <span>💼 ${j.experience || 'Flexible'}</span>
            </div>
            <p class="job-desc">${j.description || ''}</p>
          </div>
          <div>
            <p style="font-weight:700; color:#102A43; margin-bottom:10px;">💰 ${j.salary || 'As per standards'}</p>
            <a href="apply.html?position=${encodeURIComponent(j.title || '')}" class="btn-apply" style="display:block;">Apply Now</a>
          </div>
        </div>
      `).join('');
    })
    .catch(err => {
      console.error(err);
      countEl.textContent = "Unable to load openings.";
      grid.innerHTML = "<p>Please ensure your Vacancy Google Sheet is set to 'Anyone with the link can view'.</p>";
    });
});

function parseSimpleCSV(text) {
  const lines = text.split("\n");
  if (lines.length < 2) return [];
  
  const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
  const results = [];

  for (let i = 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    const current = lines[i].split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);
    const obj = {};
    headers.forEach((h, index) => {
      obj[h.toLowerCase().replace(/\s+/g, '')] = current[index] ? current[index].trim().replace(/^"|"$/g, '') : '';
    });
    results.push(obj);
  }
  return results;
}
