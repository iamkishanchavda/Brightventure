// Bright Venture Consultancy - Candidate application receiver
// IMPORTANT: Deploy this Apps Script as a Web App after updating the code.
// Execute as: Me | Who has access: Anyone
const CANDIDATE_SHEET_ID = '1C6TGhWfhcMAaGnCVr6v-qE7gKgBvrJYUhHHgn7oHXzc';
const RESUME_FOLDER_ID = '1H-PTp2Z2PT-4chRndSkUrH4gJKatcSU1';

const BV_HEADERS = [
  'Name', 'Contact No.', 'Current Designation', 'Department',
  'Current Salary', 'Expected Salary', 'Current Location', 'Hometown',
  'State', 'Highest Qualification', 'Current / Previous Company',
  'Total Experience', 'Notice Period', 'Reason for Change',
  'Preferred Location', 'Applied Position', 'Resume Link', 'Submitted At'
];

function bvNormalizeHeader(value) {
  return String(value || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function bvHeaderAliases() {
  return {
    name: ['name', 'fullname', 'candidatename'],
    contactNo: ['contactno', 'contactnumber', 'phone', 'mobileno', 'mobile', 'phonenumber'],
    currentDesignation: ['currentdesignation', 'designation', 'currentrole'],
    department: ['department', 'function'],
    currentSalary: ['currentsalary', 'currentsalaryinhandctc', 'salary'],
    expectedSalary: ['expectedsalary', 'expectedsalaryctc'],
    currentLocation: ['currentlocation', 'location', 'city'],
    hometown: ['hometown', 'nativeplace'],
    state: ['state'],
    highestQualification: ['highestqualification', 'qualification', 'education'],
    company: ['currentpreviouscompany', 'company', 'currentcompany', 'previouscompany'],
    totalExperience: ['totalexperience', 'experience', 'workexperience'],
    noticePeriod: ['noticeperiod', 'availability'],
    reasonForChange: ['reasonforchange', 'reason'],
    preferredLocation: ['preferredlocation', 'preferredcity'],
    appliedPosition: ['appliedposition', 'position', 'jobtitle', 'jobappliedfor'],
    resumeUrl: ['resumelink', 'resumeurl', 'resume'],
    submittedAt: ['submittedat', 'timestamp', 'applicationdate', 'date']
  };
}

function doPost(e) {
  let uploadedFile = null;
  try {
    const raw = e && e.postData && e.postData.contents ? e.postData.contents : '';
    const data = raw ? JSON.parse(raw) : (e && e.parameter ? e.parameter : {});

    if (!data.name || !data.contactNo || !data.appliedPosition) {
      throw new Error('Missing required application details.');
    }

    const lock = LockService.getScriptLock();
    lock.waitLock(30000);
    try {
      const ss = SpreadsheetApp.openById(CANDIDATE_SHEET_ID);
      const sheet = ss.getSheets()[0];
      const lastColumn = Math.max(sheet.getLastColumn(), 1);
      let headers = sheet.getRange(1, 1, 1, lastColumn).getDisplayValues()[0];
      const headerIsBlank = headers.every(h => !String(h || '').trim());

      if (headerIsBlank) {
        sheet.getRange(1, 1, 1, BV_HEADERS.length).setValues([BV_HEADERS]);
        headers = BV_HEADERS.slice();
      } else {
        // Add missing tracking columns without disturbing existing candidate columns.
        const normalized = headers.map(bvNormalizeHeader);
        ['Resume Link', 'Submitted At'].forEach(label => {
          if (!normalized.includes(bvNormalizeHeader(label))) {
            headers.push(label);
            sheet.getRange(1, headers.length).setValue(label);
          }
        });
      }

      let resumeUrl = '';
      if (data.resumeBase64 && data.resumeFileName) {
        const folder = DriveApp.getFolderById(RESUME_FOLDER_ID);
        const bytes = Utilities.base64Decode(data.resumeBase64);
        const safeName = String(data.name || 'Candidate').replace(/[^a-zA-Z0-9 _-]/g, '').trim() || 'Candidate';
        const safeFileName = String(data.resumeFileName).replace(/[^a-zA-Z0-9._-]/g, '_');
        const mime = data.resumeMimeType || 'application/octet-stream';
        const blob = Utilities.newBlob(bytes, mime, safeName + '_' + safeFileName);
        uploadedFile = folder.createFile(blob);
        resumeUrl = uploadedFile.getUrl();
      }

      const values = {
        name: data.name || '',
        contactNo: data.contactNo || '',
        currentDesignation: data.currentDesignation || '',
        department: data.department || '',
        currentSalary: data.currentSalary || '',
        expectedSalary: data.expectedSalary || '',
        currentLocation: data.currentLocation || '',
        hometown: data.hometown || '',
        state: data.state || '',
        highestQualification: data.highestQualification || '',
        company: data.company || '',
        totalExperience: data.totalExperience || '',
        noticePeriod: data.noticePeriod || '',
        reasonForChange: data.reasonForChange || '',
        preferredLocation: data.preferredLocation || '',
        appliedPosition: data.appliedPosition || '',
        resumeUrl: resumeUrl,
        submittedAt: new Date()
      };

      const aliases = bvHeaderAliases();
      const normalizedHeaders = headers.map(bvNormalizeHeader);
      const row = headers.map(header => {
        const normalized = bvNormalizeHeader(header);
        for (const key in aliases) {
          if (aliases[key].includes(normalized)) return values[key] || '';
        }
        return '';
      });

      // Fallback to the legacy A:R order if a pre-existing header row uses unrecognised labels.
      const matched = row.filter(value => value !== '').length;
      if (matched < 3) {
        const legacy = [
          values.name, values.contactNo, values.currentDesignation, values.department,
          values.currentSalary, values.expectedSalary, values.currentLocation, values.hometown,
          values.state, values.highestQualification, values.company, values.totalExperience,
          values.noticePeriod, data.reasonForChange || '', values.preferredLocation,
          values.appliedPosition, values.resumeUrl, values.submittedAt
        ];
        while (legacy.length < headers.length) legacy.push('');
        sheet.appendRow(legacy.slice(0, headers.length));
      } else {
        sheet.appendRow(row);
      }
    } finally {
      lock.releaseLock();
    }

    return ContentService.createTextOutput(JSON.stringify({
      status: 'success',
      message: 'Application received.',
      resumeUrl: uploadedFile ? uploadedFile.getUrl() : ''
    })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      status: 'error',
      message: String(err && err.message ? err.message : err)
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService.createTextOutput(JSON.stringify({
    status: 'active',
    message: 'Bright Venture candidate application backend is running.'
  })).setMimeType(ContentService.MimeType.JSON);
}
