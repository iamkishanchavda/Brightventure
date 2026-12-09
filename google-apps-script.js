const SHEET_ID = '1MWMA7Wv80AX2Wmek1vsf2958k8i8oR72';
const FOLDER_ID = '1H-PTp2Z2PT-4chRndSkUrH4gJKatcSU1';

function doPost(e) {
  try {
    let data = {};
    if (e.postData && e.postData.contents) {
      data = JSON.parse(e.postData.contents);
    } else if (e.parameter) {
      data = e.parameter;
    }

    const ss = SpreadsheetApp.openById(SHEET_ID);
    const sheet = ss.getSheets()[0];

    if (!sheet.getRange('Q1').getValue()) sheet.getRange('Q1').setValue('Resume Link');
    if (!sheet.getRange('R1').getValue()) sheet.getRange('R1').setValue('Submitted At');
    if (!sheet.getRange('S1').getValue()) sheet.getRange('S1').setValue('Email ID');
    if (!sheet.getRange('T1').getValue()) sheet.getRange('T1').setValue('Application Type');
    if (!sheet.getRange('U1').getValue()) sheet.getRange('U1').setValue('Desired Job Profile');
    if (!sheet.getRange('V1').getValue()) sheet.getRange('V1').setValue('Desired Category');

    // Accept older field names too, so a mismatch never silently skips the upload
    data.resumeFileName = data.resumeFileName || data.resumeName || '';
    data.company = data.company || data.currentPreviousCompany || '';

    let resumeUrl = '';
    if (data.resumeBase64 && data.resumeBase64.length > 21 * 1024 * 1024) {
      throw new Error('Resume is larger than 15 MB.');
    }
    if (data.resumeBase64 && data.resumeFileName) {
      const folder = DriveApp.getFolderById(FOLDER_ID);
      const bytes = Utilities.base64Decode(data.resumeBase64);
      const cleanName = (data.name || 'Candidate').replace(/[^a-zA-Z0-9_\- ]/g, '') + '_' + data.resumeFileName;
      const blob = Utilities.newBlob(bytes, data.resumeMimeType || 'application/octet-stream', cleanName);
      const file = folder.createFile(blob);
      resumeUrl = file.getUrl();
    }

    sheet.appendRow([
      data.name || '',
      data.contactNo || '',
      data.currentDesignation || '',
      data.department || '',
      data.currentSalary || '',
      data.expectedSalary || '',
      data.currentLocation || '',
      data.hometown || '',
      data.state || '',
      data.highestQualification || '',
      data.company || '',
      data.totalExperience || '',
      data.noticePeriod || '',
      data.reasonForChange || '',
      data.preferredLocation || '',
      data.appliedPosition || '',
      resumeUrl,
      new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
      data.email || '',
      data.applicationType || 'Job Application',
      data.desiredJobProfile || '',
      data.desiredCategory || ''
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'success', resumeUrl: resumeUrl }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'active', message: 'Backend running.' }))
    .setMimeType(ContentService.MimeType.JSON);
}
