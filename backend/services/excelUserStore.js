const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

const DB_DIR = path.join(__dirname, '..', 'database');
const EXCEL_PATH = path.join(DB_DIR, 'users_credentials.xlsx');

function syncUsersToExcel(users = []) {
  try {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }

    // Store customer user credentials cleanly (never writing raw passwords)
    const customerRows = users
      .filter((u) => u.role !== 'admin')
      .map((u, idx) => ({
        'S.No': idx + 1,
        'Full Name': u.name || '',
        Username: u.username || '',
        'Email ID': u.email || '',
        'Phone Number': u.phone || '',
        'Email Verified': u.emailVerified ? 'Yes' : 'No',
        'Phone Verified': u.phoneVerified ? 'Yes' : 'No',
        'Registered At': u.createdAt ? new Date(u.createdAt).toLocaleString('en-IN') : '',
      }));

    const sheet = XLSX.utils.json_to_sheet(
      customerRows.length
        ? customerRows
        : [
            {
              'S.No': '',
              'Full Name': '',
              Username: '',
              'Email ID': '',
              'Phone Number': '',
              'Email Verified': '',
              'Phone Verified': '',
              'Registered At': '',
            },
          ]
    );

    // Readable Excel column widths
    sheet['!cols'] = [
      { wch: 6 },
      { wch: 24 },
      { wch: 20 },
      { wch: 30 },
      { wch: 16 },
      { wch: 14 },
      { wch: 14 },
      { wch: 22 },
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, sheet, 'User Credentials');
    XLSX.writeFile(workbook, EXCEL_PATH);

    return { path: EXCEL_PATH, count: customerRows.length };
  } catch (err) {
    console.warn('⚠️  Could not update users_credentials.xlsx (is it open in Excel?):', err.message);
    return null;
  }
}

module.exports = { syncUsersToExcel, EXCEL_PATH };
