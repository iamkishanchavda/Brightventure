/* Bright Venture - shared vacancy loader (used by index.html, jobs.html, and apply.html) */
const VACANCY_SHEET_ID = '1HNj64bIiynPF1rqHbstLvR3HcJiMfeIm';
const VACANCY_SHEET_CSV_URL = `https://docs.google.com/spreadsheets/d/1HNj64bIiynPF1rqHbstLvR3HcJiMfeIm/gviz/tq?tqx=out:csv`;

/* Paste your deployed Google Apps Script Web App URL below */
const CANDIDATE_APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbz8B8Y88-oOmwk6Hx-O50wuDEYk6wApp44RBhY4kA3PuAMUTiEjmoGX0pj07naM-nWz/exec';

/* Shown only if Google Sheets cannot be reached */
const BV_FALLBACK_JOBS = [
  {
    "title": "CNC / VMC Machine Operator",
    "category": "Manufacturing",
    "location": "Rajkot City",
    "experience": "1–4 Years",
    "type": "Full Time",
    "salary": "10000-15000",
    "description": "Operate precision CNC/VMC machinery, read engineering drawings, and maintain quality tolerances in brass & engineering unit."
  },
  {
    "title": "HR Executive / Recruiter",
    "category": "Corporate Offices",
    "location": "Rajkot City",
    "experience": "1–3 Years",
    "type": "Full Time",
    "salary": "10000-15000",
    "description": "Handle end-to-end candidate sourcing, screening, interview coordination, attendance tracking, and employee onboarding."
  },
  {
    "title": "Full Stack Web Developer",
    "category": "IT & Technology",
    "location": "Rajkot City",
    "experience": "2–5 Years",
    "type": "Full Time",
    "salary": "10000-15000",
    "description": "Build and maintain responsive web applications using React, Node.js, REST APIs, and modern SQL/NoSQL databases."
  },
  {
    "title": "Quality Control (QC) Inspector",
    "category": "Brass & Engineering",
    "location": "Rajkot City",
    "experience": "1–5 Years",
    "type": "Full Time",
    "salary": "10000-15000",
    "description": "Perform dimensional inspections using vernier calipers, micrometers, and gauges, and prepare daily QC inspection reports."
  },
  {
    "title": "Senior Accountant (Tally & GST)",
    "category": "Financial & Consulting",
    "location": "Rajkot City",
    "experience": "3–6 Years",
    "type": "Full Time",
    "salary": "10000-15000",
    "description": "Manage Tally Prime entries, GST return filings, TDS compliance, vendor reconciliation, and monthly MIS financial statements."
  },
  {
    "title": "Warehouse & Logistics Supervisor",
    "category": "Logistics & Transport",
    "location": "Rajkot City",
    "experience": "2–5 Years",
    "type": "Full Time",
    "salary": "10000-15000",
    "description": "Supervise dispatch, inventory audits, inward/outward stock records, fleet scheduling, and warehouse safety compliance."
  },
  {
    "title": "Production Shift Supervisor",
    "category": "Manufacturing",
    "location": "Rajkot City",
    "experience": "3–7 Years",
    "type": "Full Time",
    "salary": "10000-15000",
    "description": "Lead factory floor production teams, meet daily output targets, manage shift rosters, and ensure shop-floor safety standards."
  },
  {
    "title": "Sales & Customer Support Executive",
    "category": "Retail & E-commerce",
    "location": "Rajkot City",
    "experience": "Fresher–2 Years",
    "type": "Full Time",
    "salary": "10000-15000",
    "description": "Handle inbound/outbound client queries, marketplace order coordination, CRM updates, and B2B/B2C sales follow-ups."
  },
  {
    "title": "Automobile Service Advisor",
    "category": "Automotive & Mobility",
    "location": "Rajkot City",
    "experience": "1–4 Years",
    "type": "Full Time",
    "salary": "10000-15000",
    "description": "Greet workshop customers, inspect vehicle service requirements, prepare job cards, estimate costs, and coordinate timely delivery."
  },
  {
    "title": "Back Office & Data Entry Operator",
    "category": "Administration",
    "location": "Rajkot City",
    "experience": "Fresher–2 Years",
    "type": "Full Time",
    "salary": "10000-15000",
    "description": "Maintain Excel sheets, e-commerce product listings, invoicing records, documentation, and daily office administrative support."
  }
];

function bvParseCSV(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = ''; rows.push(row); row = [];
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter(r => r.some(x => x.trim() !== ''));
}

function bvEsc(t) {
  return String(t == null ? '' : t).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}

function bvFormatSalary(sal) {
  if (!sal) return '';
  const s = String(sal).trim();
  if (/^\d+\s*[-–]\s*\d+$/.test(s)) {
    const parts = s.split(/[-–]/).map(n => Number(n.trim()).toLocaleString('en-IN'));
    return '₹' + parts[0] + ' – ₹' + parts[1] + ' / month';
  }
  if (/^\d+$/.test(s)) {
    return '₹' + Number(s).toLocaleString('en-IN') + ' / month';
  }
  return s;
}

function bvRowsToJobs(csvText) {
  const rows = bvParseCSV(csvText.replace(/^\uFEFF/, ''));
  const head = rows.shift().map(h => h.trim().toLowerCase());
  const col = n => head.indexOf(n);
  const idx = {
    title: col('job title'),
    category: col('category'),
    location: col('location'),
    experience: col('experience'),
    type: col('job type'),
    salary: col('salary'),
    description: col('description'),
    active: col('active')
  };
  if (idx.title < 0) throw new Error('Header "Job Title" not found in sheet');
  const get = (r, k) => (idx[k] > -1 && r[idx[k]] ? r[idx[k]].trim() : '');
  return rows
    .filter(r => get(r, 'title') && !/^(no|n|closed|inactive|0|false)$/i.test(get(r, 'active')))
    .map(r => ({
      title: get(r, 'title'),
      category: get(r, 'category'),
      location: get(r, 'location'),
      experience: get(r, 'experience'),
      type: get(r, 'type'),
      salary: get(r, 'salary'),
      description: get(r, 'description')
    }));
}

/* Returns the list of active jobs (sheet order). Cached for 1 minute per browser tab. */
async function bvGetJobs() {
  try {
    let cached = null;
    try { cached = JSON.parse(sessionStorage.getItem('bv_vac') || 'null'); } catch (e) {}
    if (cached && Date.now() - cached.t < 60000) return cached.jobs;
    const url = VACANCY_SHEET_CSV_URL + '&t=' + Date.now();
    const res = await fetch(url);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const jobs = bvRowsToJobs(await res.text());
    try { sessionStorage.setItem('bv_vac', JSON.stringify({ t: Date.now(), jobs: jobs })); } catch (e) {}
    return jobs;
  } catch (err) {
    console.warn('Vacancy sheet could not be loaded, showing built-in list.', err);
    return BV_FALLBACK_JOBS;
  }
}

function bvApplyLabel(job) {
  return job.location ? job.title + ' (' + job.location + ')' : job.title;
}

function bvJobCardHTML(j) {
  const formattedSalary = bvFormatSalary(j.salary);
  return '<div class="job-card"><div>' +
    '<div class="job-top"><h3>' + bvEsc(j.title) + '</h3>' +
    (j.category ? '<span class="job-badge">' + bvEsc(j.category) + '</span>' : '') + '</div>' +
    '<div class="job-meta">' +
      (j.location ? '<span>📍 ' + bvEsc(j.location) + '</span>' : '') +
      (j.experience ? '<span>💼 ' + bvEsc(j.experience) + '</span>' : '') +
      (j.type ? '<span>🕒 ' + bvEsc(j.type) + '</span>' : '') +
      (formattedSalary ? '<span class="job-salary">💰 ' + bvEsc(formattedSalary) + '</span>' : '') +
    '</div>' +
    (j.description ? '<p class="job-desc">' + bvEsc(j.description) + '</p>' : '') +
    '</div><a class="btn btn-apply" href="apply.html?job=' + encodeURIComponent(bvApplyLabel(j)) + '">Apply Now</a></div>';
}
