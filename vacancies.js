// ==========================================
// CONFIGURATION
// ==========================================
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbz8B8Y88-oOmwk6Hx-O50wuDEYk6wApp44RBhY4kA3PuAMUTiEjmoGX0pj07naM-nWz/exec";
const VACANCY_SHEET_ID = '1HNj64bIiynPF1rqHbstLvR3HcJiMfeIm';
const VACANCY_CSV_URL = `https://docs.google.com/spreadsheets/d/${VACANCY_SHEET_ID}/gviz/tq?tqx=out:csv`;

// ==========================================
// FETCH AND RENDER VACANCIES
// ==========================================
document.addEventListener("DOMContentLoaded", function () {
  const jobContainer = document.getElementById("job-listings-container") || document.getElementById("vacancies-list");
  
  if (jobContainer) {
    fetch(VACANCY_CSV_URL)
      .then(response => {
        if (!response.ok) throw new Error("Network response was not ok");
        return response.text();
      })
      .then(csvText => {
        const rows = parseCSV(csvText);
        renderJobs(rows, jobContainer);
      })
      .catch(err => {
        console.error("Error loading vacancies:", err);
        jobContainer.innerHTML = "<p style='color: red; padding: 20px;'>Unable to load current job openings. Please ensure your Vacancy Google Sheet is set to 'Anyone with the link can view'.</p>";
      });
  }

  const applyForm = document.getElementById("applyForm") || document.getElementById("application-form");
  if (applyForm) {
    applyForm.addEventListener("submit", handleFormSubmit);
  }
});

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
      const key = headers[j] ? headers[j].trim().replace(/^"|"$/g, '') : `col_${j}`;
      obj[key] = currentLine[j] ? currentLine[j].trim().replace(/^"|"$/g, '') : "";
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
    // Matches common column headers case-insensitively
    const title = job.Position || job.Title || job.JobTitle || job.position || job.title || "Open Position";
    const department = job.Department || job.department || "General";
    const location = job.Location || job.location || "Jamnagar / Gujarat";
    const experience = job.Experience || job.experience || "Not specified";
    const salary = job.Salary || job.salary || "As per industry standards";
    const description = job.Description || job.description || "Exciting opportunity at Bright Venture Consultancy.";

    html += `
      <div class="job-card" style="background:#fff; border: 1px solid #e2e8f0; padding: 24px; margin-bottom: 20px; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
        <h3 style="margin-top:0; color:#1e293b;">${title}</h3>
        <p style="color: #64748b; margin-bottom: 8px;"><strong>Department:</strong> ${department} &nbsp;|&nbsp; <strong>Location:</strong> ${location}</p>
        <p style="color: #64748b; margin-bottom: 8px;"><strong>Experience:</strong> ${experience} &nbsp;|&nbsp; <strong>Salary:</strong> ${salary}</p>
        <p style="color: #334155; margin: 12px 0;">${description}</p>
        <a href="apply.html?position=${encodeURIComponent(title)}" class="apply-btn" style="display:inline-block; background:#2563eb; color:#fff; padding:10px 20px; text-decoration:none; border-radius:6px; font-weight:500; margin-top:8px;">Apply Now</a>
      </div>
    `;
  });
  container.innerHTML = html;
}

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
