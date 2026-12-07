# Bright Venture website update

## Files updated
- `vacancies.js`: robust Google Sheets CSV reader, active-vacancy filtering, safe job cards, and all-openings search/filter.
- `index.html`: homepage now shows the first six active vacancies and an accurate View All count.
- `jobs.html`: renders every active vacancy and supports title/location/description search plus category filtering.
- `apply.html`: completes the previously truncated application JavaScript, keeps the selected job title, uploads the resume, and offers WhatsApp as an alternative.
- `google-apps-script.js`: writes applications to the supplied Candidates spreadsheet and stores resume files in the configured Drive folder.

## Vacancy spreadsheet
Spreadsheet ID: `1jDd4EfSKluTmIKxbb68LQYzCje1gQZ3bdjs_MTWwR6k`

Expected first-row headings:
`Job Title | Category | Location | Experience | Salary | Job Type | Description | Active`

The website displays rows where `Active` is `Yes`, `True`, `1`, `Active`, or `Open`.
The spreadsheet must allow link viewers to view the vacancy data. Do not publish candidate information.

## Candidate spreadsheet and Apps Script
Candidate spreadsheet ID configured in `google-apps-script.js`:
`1C6TGhWfhcMAaGnCVr6v-qE7gKgBvrJYUhHHgn7oHXzc`

1. Open the existing Google Apps Script project connected to the currently deployed web app.
2. Replace its code with the contents of `google-apps-script.js`.
3. Confirm the script owner has Editor access to the Candidates spreadsheet and access to the configured Drive folder ID in the script.
4. In Apps Script, choose **Deploy → Manage deployments**. Edit the existing Web App deployment, select **New version**, and deploy. Keep **Execute as: Me** and set **Who has access: Anyone**.
5. If you create a new deployment instead of updating the existing one, copy its `/exec` URL into `CANDIDATE_APPS_SCRIPT_URL` in `vacancies.js`.
6. Test with a sample application and confirm a new row appears in the Candidates sheet and the resume appears in the Drive folder.

The candidate spreadsheet stays private. The browser sends applications to Apps Script; it does not read candidate records.

## Publish
Upload/replace the updated website files in the same GitHub repository and publish as usual. Keep the existing site structure and CSS design.

## Notes
- The browser cannot read the response body from the cross-origin Apps Script `no-cors` submission, so the form uses the successful network hand-off as its submission confirmation. Verify the first test application in the spreadsheet.
- The resume folder ID is retained from the original repository's Apps Script. Confirm it is the intended Drive folder before deployment.
- If the vacancy sheet's first tab is not the tab you want to publish, set its `gid` in the two URLs in `VACANCY_CSV_URLS`.
