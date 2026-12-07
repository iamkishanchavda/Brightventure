// ==========================================
// CONFIGURATION
// ==========================================
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbz8B8Y88-oOmwk6Hx-O50wuDEYk6wApp44RBhY4kA3PuAMUTiEjmoGX0pj07naM-nWz/exec";
const VACANCY_SHEET_ID = '1jDd4EfSKluTmIKxbb68LQYzCje1gQZ3bdjs_MTWwR6k';
const VACANCY_CSV_URL = `https://docs.google.com/spreadsheets/d/${VACANCY_SHEET_ID}/gviz/tq?tqx=out:csv`;

// ==========================================
// FUNCTIONS REQUIRED BY jobs.html
// ==========================================
function bvGetJobs() {
  return fetch(VACANCY_CSV_URL)
    .then(response => {
      if (!response.ok) throw new Error("Failed to fetch job listings CSV");
      return response.text();
    })
    .then(csvText => parseCSV(csvText))
    .catch(err => {
      console.error("Error loading vacancies:", err);
      return [];
    });
}

function bvFormatSalary(salary) {
  if (!salary) return "As per industry standards";
  return salary;
}

function bvJobCardHTML(job) {
  // Only render if Active status is 'Yes' (case-insensitive)
  const activeStatus = (job.Active || job.active || "Yes").trim();
  if (activeStatus.toLowerCase() !== "yes") return "";

  const title = job["Job Title"] || job.JobTitle || job.Position || job.Title || "Open Position";
  const department = job.Category || job.Department || "General";
  const location = job.Location || "Jamnagar / Gujarat";
  const experience = job.Experience || "Not specified";
  const salary = bvFormatSalary(job.Salary);
  const description = job.Description || "Exciting opportunity at Bright Venture Consultancy.";

  return `
    <div class="job-card" data-category="${department}">
      <div>
        <div class="job-top">
          <h3>${title}</h3>
          <span class="job-badge">${department}</span>
        </div>
        <div class="job-meta">
          <span>📍 ${location}</span>
          <span>⏳ ${experience}</span>
          <span class="job-salary">💰 ${salary}</span>
        </div>
        <p class="job-desc">${description}</p>
      </div>
      <a href="apply.html?position=${encodeURIComponent(title)}" class="btn-apply">Apply Now</a>
    </div>
  `;
}

// ==========================================
// ROBUST CSV PARSER (Handles Quotes & Commas)
// ==========================================
function parseCSV(text) {
  const lines = text.split("\n");
  const result = [];
  if (lines.length < 2) return result;
  
  const headers = parseCSVLine(lines[0]);

  for (let i = 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    const currentLine = parseCSVLine(lines[i]);
    const obj = {};
    for (let j = 0; j < headers.length; j++) {
      const key = headers[j] ? headers[j].trim() : `col_${j}`;
      obj[key] = currentLine[j] ? currentLine[j].trim() : "";
    }
    result.push(obj);
  }
  return result;
}

function parseCSVLine(line) {
  const values = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++; // Skip escaped quote
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      values.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  values.push(current);
  return values.map(val => val.replace(/^"|"$/g, '').trim());
}

// ==========================================
// HANDLE APPLICATION FORM SUBMISSION
// ==========================================
document.addEventListener("DOMContentLoaded", function () {
  const applyForm = document.getElementById("applyForm") || document.getElementById("application-form");
  if (applyForm) {
    applyForm.addEventListener("submit", handleFormSubmit);
  }
});

function handleFormSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const submitBtn = form.querySelector("button[type='submit']") || form.querySelector("input[type='submit']");
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = "Submitting...";
  }

  const fileInput = form.querySelector("input[type='file']");
  if (fileInput && fileInput.files[0]) {
    const file = fileInput.files[0];
    const reader = new FileReader();
    reader.onload = function (uploadEvent) {
      const base64String = uploadEvent.target.result.split(",")[1];
      sendDataToScript(form, base64String, file.name, file.type, submitBtn);
    };
    reader.readAsDataURL(file);
  } else {
    sendDataToScript(form, null, null, null, submitBtn);
  }
}

function sendDataToScript(form, resumeBase64, resumeFileName, resumeMimeType, submitBtn) {
  const formData = new FormData(form);
  const data = {};
  formData.forEach((value, key) => { data[key] = value; });

  if (resumeBase64) {
    data.resumeBase64 = resumeBase64;
    data.resumeFileName = resumeFileName;
    data.resumeMimeType = resumeMimeType;
  }

  fetch(SCRIPT_URL, {
    method: "POST",
    body: JSON.stringify(data),
    headers: { "Content-Type": "text/plain;charset=utf-8" },
  })
    .then(response => response.json())
    .then(result => {
      if (result.status === "success") {
        alert("Application submitted successfully!");
        form.reset();
      } else {
        alert("Submission failed: " + (result.message || "Unknown error"));
      }
      location.reload();
    })
    .catch(error => {
      console.error("Network or script error:", error);
      alert("An error occurred while submitting your application.");
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Submit Application";
      }
    });
}
```[cite: 3, 5]

### Final Step:
1. Save and commit your updated `vacancies.js` file to GitHub.
2. Open your live website in an **Incognito / Private Window** (or press `Ctrl + Shift + R`) to bypass cached browser memory. Your job listings will now populate cleanly right out of your Google Sheet!
