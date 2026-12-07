// ==========================================
// CONFIGURATION
// ==========================================
// Replace this URL with your deployed Google Apps Script Web App URL
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbz8B8Y88-oOmwk6Hx-O50wuDEYk6wApp44RBhY4kA3PuAMUTiEjmoGX0pj07naM-nWz/exec";

// Vacancy Google Sheet ID
const VACANCY_SHEET_ID = '1HNj64bIiynPF1rqHbstLvR3HcJiMfeIm';
const VACANCY_CSV_URL = `https://docs.google.com/spreadsheets/d/${VACANCY_SHEET_ID}/gviz/tq?tqx=out:csv`;

// ==========================================
// FETCH AND RENDER VACANCIES
// ==========================================
document.addEventListener("DOMContentLoaded", function () {
  const jobContainer = document.getElementById("job-listings-container") || document.getElementById("vacancies-list");
  
  if (jobContainer) {
    fetch(VACANCY_CSV_URL)
      .then(response => response.text())
      .then(csvText => {
        const rows = parseCSV(csvText);
        renderJobs(rows, jobContainer);
      })
      .catch(err => {
        console.error("Error loading vacancies:", err);
        if (jobContainer) {
          jobContainer.innerHTML = "<p>Unable to load current job openings at the moment. Please try again later.</p>";
        }
      });
  }

  // Handle Application Form Submission if present on the page
  const applyForm = document.getElementById("applyForm") || document.getElementById("application-form");
  if (applyForm) {
    applyForm.addEventListener("submit", handleFormSubmit);
  }
});

// Simple CSV parser for Google Sheets CSV output
function parseCSV(text) {
  const lines = text.split("\n");
  const result = [];
  const headers = parseCSVLine(lines[0]);

  for (let i = 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    const currentLine = parseCSVLine(lines[i]);
    const obj = {};
    for (let j = 0; j < headers.length; j++) {
      obj[headers[j].trim()] = currentLine[j] ? currentLine[j].trim() : "";
    }
    result.push(obj);
  }
  return result;
}

function parseCSVLine(text) {
  const re = /(?!\s*$)\s*(?:'([^']*(?:\\.[^']*)*)'|"([^"]*(?:\\.[^"]*)*)"|([^,\s*][^,]*))\s*(?:,\s*|$)/g;
  const result = [];
  let match;
  while ((match = re.exec(text)) !== null) {
    result.push(match[1] || match[2] || match[3] || "");
  }
  return result;
}

function renderJobs(jobs, container) {
  if (!jobs.length) {
    container.innerHTML = "<p>No open positions found at this time.</p>";
    return;
  }

  let html = "";
  jobs.forEach(job => {
    const title = job.Position || job.Title || job.JobTitle || "Open Position";
    const department = job.Department || "General";
    const location = job.Location || "Jamnagar / Gujarat";
    const experience = job.Experience || "Not specified";

    html += `
      <div class="job-card" style="border: 1px solid #ddd; padding: 20px; margin-bottom: 15px; border-radius: 8px;">
        <h3>${title}</h3>
        <p><strong>Department:</strong> ${department} | <strong>Location:</strong> ${location}</p>
        <p><strong>Experience:</strong> ${experience}</p>
        <a href="apply.html?position=${encodeURIComponent(title)}" class="apply-btn" style="display:inline-block; background:#0056b3; color:#fff; padding:8px 16px; text-decoration:none; border-radius:4px; margin-top:10px;">Apply Now</a>
      </div>
    `;
  });
  container.innerHTML = html;
}

// ==========================================
// HANDLE APPLICATION SUBMISSION & FILE UPLOAD
// ==========================================
function handleFormSubmit(e) {
  e.preventDefault();

  if (!SCRIPT_URL || SCRIPT_URL.includes("YOUR_")) {
    alert("Submission endpoint not configured yet. Please verify your Apps Script Web App URL in vacancies.js.");
    return;
  }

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
      sendDataToScript(form, base64String, file.name, file.type);
    };
    reader.onerror = function (error) {
      console.error("File reading error:", error);
      alert("Error reading file. Please try again.");
      resetButton(submitBtn);
    };
    reader.readAsDataURL(file);
  } else {
    sendDataToScript(form, null, null, null);
  }
}

function sendDataToScript(form, resumeBase64, resumeFileName, resumeMimeType) {
  const formData = new FormData(form);
  const data = {};

  formData.forEach((value, key) => {
    data[key] = value;
  });

  if (resumeBase64) {
    data.resumeBase64 = resumeBase64;
    data.resumeFileName = resumeFileName;
    data.resumeMimeType = resumeMimeType;
  }

  fetch(SCRIPT_URL, {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      "Content-Type": "text/plain;charset=utf-8",
    },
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
      alert("An error occurred while submitting your application. Please check your connection and try again.");
      location.reload();
    });
}

function resetButton(btn) {
  if (btn) {
    btn.disabled = false;
    btn.textContent = "Submit Application";
  }
}
