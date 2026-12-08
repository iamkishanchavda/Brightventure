// ==========================================
// CONFIGURATION
// ==========================================
const CANDIDATE_APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbz8B8Y88-oOmwk6Hx-O50wuDEYk6wApp44RBhY4kA3PuAMUTiEjmoGX0pj07naM-nWz/exec";
const VACANCY_SHEET_ID = '1jDd4EfSKluTmIKxbb68LQYzCje1gQZ3bdjs_MTWwR6k';
const VACANCY_CSV_URL = `https://docs.google.com/spreadsheets/d/${VACANCY_SHEET_ID}/gviz/tq?tqx=out:csv`;

// ==========================================
// SHARED HELPER FUNCTIONS (Used by jobs.html & apply.html)
// ==========================================
function bvGetJobs() {
  return fetch(VACANCY_CSV_URL)
    .then(res => {
      if (!res.ok) throw new Error("Failed to fetch CSV");
      return res.text();
    })
    .then(csv => parseCSV(csv))
    .catch(err => {
      console.error("Error loading vacancies:", err);
      return [];
    });
}

function bvApplyLabel(job) {
  return job["Job Title"] || job.JobTitle || job.Title || job.Position || "Open Position";
}

function bvFormatSalary(salary) {
  if (!salary) return "As per industry standards";
  const clean = String(salary).trim();
  if (!clean) return "As per industry standards";

  // Already has ₹ or / month or is pure text like "By Candidate"
  if (clean.includes("₹") || /\/|\bmonth\b|\byear\b|\bctc\b|\bcandidate\b|\bnegotiable\b/i.test(clean)) {
    return clean;
  }

  // Starts with a number (single value like "15000" or range like "10000-15000" / "15000 - 20000")
  if (/^\d/.test(clean)) {
    return `₹${clean} / month`;
  }

  return clean;
}

function bvEsc(str) {
  if (!str) return '';
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function bvJobCardHTML(job) {
  const title = bvApplyLabel(job);
  const category = job.Category || job.Department || "General";
  const location = job.Location || "Jamnagar / Gujarat";
  const experience = job.Experience || "Flexible";
  const salary = bvFormatSalary(job.Salary);
  const description = job.Description || "";
  const activeStatus = (job.Active || "Yes").trim();

  if (activeStatus.toLowerCase() !== "yes") return "";

  return `
    <div class="job-card" data-category="${category}">
      <div>
        <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:8px;">
          <h3 style="margin:0;">${title}</h3>
          <span style="background:rgba(36,116,197,0.12); color:#2474C5; padding:2px 8px; border-radius:999px; font-size:0.75rem; font-weight:700;">${category}</span>
        </div>
        <div style="font-size:0.85rem; color:#52606D; margin-bottom:10px;">
          <span>📍 ${location}</span> &nbsp;|&nbsp; <span>💼 ${experience}</span>
        </div>
        <p style="font-size:0.9rem; color:#1F2933; margin-bottom:15px;">${description}</p>
      </div>
      <div>
        <p style="font-weight:700; color:#102A43; margin-bottom:10px; font-size:0.9rem;">💰 ${salary}</p>
        <a href="apply.html?position=${encodeURIComponent(title)}" class="btn-apply" style="display:block; text-align:center; background:#2474C5; color:#fff; padding:10px; border-radius:8px; font-weight:600; text-decoration:none;">Apply Now</a>
      </div>
    </div>
  `;
}

// Robust CSV Parser
function parseCSV(text) {
  const lines = text.split(/\r?\n/);
  if (lines.length < 2) return [];
  
  const headers = parseCSVLine(lines[0]);
  const results = [];

  for (let i = 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    const current = parseCSVLine(lines[i]);
    const obj = {};
    headers.forEach((h, index) => {
      obj[h.trim()] = current[index] ? current[index].trim().replace(/^"|"$/g, '') : '';
    });
    results.push(obj);
  }
  return results;
}

function parseCSVLine(line) {
  const values = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      values.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  values.push(current);
  return values.map(v => v.trim().replace(/^"|"$/g, ''));
}
