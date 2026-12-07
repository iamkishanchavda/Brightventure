const SHEET_ID = '1ErUf5_Iu1tzxhtCFDtdRyHfnrIrip_puDEW2_79Pzs0';
const FOLDER_ID = '1qk7HbB6AzR2SyDO0W4YgP4sKC1XnS4jy';

function doPost(e) {
  try {
    // Parse incoming JSON data safely
    let data = {};
    if (e.postData && e.postData.contents) {
      data = JSON.parse(e.postData.contents);
    } else if (e.parameter) {
      data = e.parameter;
    }

    const ss = SpreadsheetApp.openById(SHEET_ID);
    const sheet = ss.getSheets()[0];

    // Ensure "Resume Link" and "Submitted At" headers exist in Q1 and R1
    if (!sheet.getRange('Q1').getValue()) sheet.getRange('Q1').setValue('Resume Link');
    if (!sheet.getRange('R1').getValue()) sheet.getRange('R1').setValue('Submitted At');

    let resumeUrl = '';
    if (data.resumeBase64 && data.resumeFileName) {
      const folder = DriveApp.getFolderById(FOLDER_ID);
      const bytes = Utilities.base64Decode(data.resumeBase64);
      const cleanName = (data.name || 'Candidate').replace(/[^a-zA-Z0-9_\- ]/g, '') + '_' + data.resumeFileName;
      const blob = Utilities.newBlob(bytes, data.resumeMimeType || 'application/pdf', cleanName);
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
      new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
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
    .createTextOutput(JSON.stringify({ status: 'active', message: 'Bright Venture Web App Backend is running successfully.' }))
    .setMimeType(ContentService.MimeType.JSON);
}
```[cite: 5]

### How to apply this updated script:
1. Open your project on [Google Script Editor](https://script.google.com/).
2. Replace all the code in your script editor with the code block above.
3. Click the save icon (`💾`) at the top.
4. **Important:** Because you changed code, click **Deploy** > **Manage deployments** > edit your existing deployment (or create a **New deployment** as a **Web app** with access set to **"Anyone"**) so that it publishes these updates live[cite: 5].
