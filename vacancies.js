// Bright Venture Consultancy - live vacancy and application configuration
const CANDIDATE_APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbz8B8Y88-oOmwk6Hx-O50wuDEYk6wApp44RBhY4kA3PuAMUTiEjmoGX0pj07naM-nWz/exec";
const VACANCY_SHEET_ID = "1jDd4EfSKluTmIKxbb68LQYzCje1gQZ3bdjs_MTWwR6k";
const VACANCY_CSV_URLS = [
  `https://docs.google.com/spreadsheets/d/${VACANCY_SHEET_ID}/gviz/tq?tqx=out:csv`,
  `https://docs.google.com/spreadsheets/d/${VACANCY_SHEET_ID}/export?format=csv`
];

function bvParseCSV(csv) {
  // Handles quoted commas, escaped quotes, and line breaks inside cells.
  const rows = [];
  let row = [], cell = "", quoted = false;
  for (let i = 0; i < csv.length; i++) {
    const ch = csv[i];
    if (ch === '"') {
      if (quoted && csv[i + 1] === '"') { cell += '"'; i++; }
      else quoted = !quoted;
    } else if (ch === "," && !quoted) {
      row.push(cell); cell = "";
    } else if ((ch === "\n" || ch === "\r") && !quoted) {
      if (ch === "\r" && csv[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some(v => String(v).trim() !== "")) rows.push(row);
      row = [];
    } else {
      cell += ch;
    }
  }
  row.push(cell);
  if (row.some(v => String(v).trim() !== "")) rows.push(row);
  if (rows.length < 2) return [];

  const headers = rows.shift().map(h => String(h).replace(/^\uFEFF/, "").trim());
  return rows.map(values => {
    const obj = {};
    headers.forEach((header, i) => { obj[header] = String(values[i] ?? "").trim(); });
    return obj;
  });
}

function bvValue(job, keys, fallback = "") {
  for (const key of keys) {
    const value = job[key];
    if (value !== undefined && value !== null && String(value).trim() !== "") return String(value).trim();
  }
  return fallback;
}

function bvNormalizeJob(raw) {
  return {
    raw,
    title: bvValue(raw, ["Job Title", "JobTitle", "Title", "Position", "Job"]),
    category: bvValue(raw, ["Category", "Department"], "General"),
    location: bvValue(raw, ["Location", "Job Location"], "Not specified"),
    experience: bvValue(raw, ["Experience", "Required Experience"], "Not specified"),
    salary: bvValue(raw, ["Salary", "CTC", "Pay"], "As per industry standards"),
    type: bvValue(raw, ["Job Type", "JobType", "Employment Type", "Type"], "Not specified"),
    description: bvValue(raw, ["Description", "Job Description", "Details"]),
    active: bvValue(raw, ["Active", "Status"], "Yes")
  };
}

function bvIsActive(job) {
  const status = String(job.active || "").trim().toLowerCase();
  return ["yes", "true", "1", "active", "open"].includes(status);
}

async function bvGetJobs() {
  let lastError;
  for (const url of VACANCY_CSV_URLS) {
    try {
      const response = await fetch(url, { cache: "no-store" });
      if (!response.ok) throw new Error(`Google Sheets returned HTTP ${response.status}`);
      const text = await response.text();
      if (/^\s*</.test(text)) throw new Error("Google Sheets returned a webpage instead of CSV. Check Anyone with the link → Viewer access.");
      const parsed = bvParseCSV(text).map(bvNormalizeJob);
      if (!parsed.length) throw new Error("No vacancy rows were found. Check the sheet tab and CSV access.");
      return parsed.filter(job => bvIsActive(job) && job.title);
    } catch (error) {
      lastError = error;
      console.warn("Vacancy source attempt failed:", error);
    }
  }
  throw lastError || new Error("Unable to load vacancies.");
}

function bvApplyLabel(job) {
  return job.title || bvValue(job, ["Job Title", "JobTitle", "Title", "Position"], "Open Position");
}

function bvFormatSalary(salary) {
  if (!salary) return "As per industry standards";
  const value = String(salary).trim();
  if (/^\d[\d,]*(\s*[-–]\s*\d[\d,]*)?$/.test(value)) {
    return "₹" + value.replace(/\s*[-–]\s*/, "–") + " / month";
  }
  return value;
}

function bvEsc(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[ch]);
}

function bvJobCardHTML(job) {
  const title = bvApplyLabel(job);
  const category = job.category || "General";
  const location = job.location || "Not specified";
  const experience = job.experience || "Not specified";
  const salary = bvFormatSalary(job.salary);
  const description = job.description || "";
  const type = job.type || "Not specified";
  return `
    <article class="job-card">
      <div>
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:8px;">
          <h3 style="margin:0;">${bvEsc(title)}</h3>
          <span style="flex-shrink:0;background:rgba(36,116,197,.12);color:#2474C5;padding:2px 8px;border-radius:999px;font-size:.75rem;font-weight:700;">${bvEsc(category)}</span>
        </div>
        <div class="job-meta">
          <span>📍 ${bvEsc(location)}</span>
          <span>💼 ${bvEsc(experience)}</span>
          <span>🕒 ${bvEsc(type)}</span>
        </div>
        ${description ? `<p class="job-desc">${bvEsc(description)}</p>` : ""}
      </div>
      <div>
        <p style="font-weight:700;color:#102A43;margin-bottom:10px;font-size:.9rem;">💰 ${bvEsc(salary)}</p>
        <a href="apply.html?position=${encodeURIComponent(title)}" class="btn-apply">Apply Now</a>
      </div>
    </article>`;
}

function bvShowJobLoadError(container, error) {
  if (!container) return;
  container.innerHTML = `<p style="grid-column:1/-1;text-align:center;color:#9b2c2c;padding:24px 0;">Job openings could not be loaded. Please refresh the page or contact Bright Venture Consultancy on +91 70166 19674.<br><small>${bvEsc(error && error.message ? error.message : "Please check spreadsheet sharing permissions.")}</small></p>`;
}

async function bvInitJobsPage() {
  const grid = document.getElementById("jobsGrid");
  if (!grid || !document.getElementById("jobSearch")) return;
  const count = document.getElementById("resultCount");
  const search = document.getElementById("jobSearch");
  const category = document.getElementById("jobCategory");
  let jobs = [];
  try {
    jobs = await bvGetJobs();
    const categories = [...new Set(jobs.map(j => j.category).filter(Boolean))].sort((a,b) => a.localeCompare(b));
    category.innerHTML = '<option value="">All Categories</option>' +
      categories.map(c => `<option value="${bvEsc(c)}">${bvEsc(c)}</option>`).join("");
    const render = () => {
      const term = search.value.trim().toLowerCase();
      const selected = category.value.toLowerCase();
      const filtered = jobs.filter(j => {
        const haystack = [j.title,j.category,j.location,j.experience,j.salary,j.type,j.description].join(" ").toLowerCase();
        return (!term || haystack.includes(term)) && (!selected || j.category.toLowerCase() === selected);
      });
      count.textContent = `Showing ${filtered.length} of ${jobs.length} active opening${jobs.length === 1 ? "" : "s"}`;
      grid.innerHTML = filtered.length ? filtered.map(bvJobCardHTML).join("") :
        '<p style="grid-column:1/-1;text-align:center;color:var(--text-muted);padding:28px 0;">No matching openings found. Try another search or category.</p>';
    };
    search.addEventListener("input", render);
    category.addEventListener("change", render);
    render();
  } catch (error) {
    if (count) count.textContent = "Unable to load openings.";
    bvShowJobLoadError(grid, error);
  }
}

document.addEventListener("DOMContentLoaded", bvInitJobsPage);
