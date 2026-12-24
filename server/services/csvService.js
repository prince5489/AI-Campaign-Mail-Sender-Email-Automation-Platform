import csvParser from 'csv-parser';
import { Parser as Json2CsvParser } from 'json2csv';
import xlsx from 'xlsx';
import stream from 'stream';

export const parseCSVOrExcelBuffer = async (fileBuffer, mimetype, filename) => {
  const isExcel = filename.endsWith('.xlsx') || filename.endsWith('.xls') || mimetype.includes('spreadsheet') || mimetype.includes('excel');

  if (isExcel) {
    const workbook = xlsx.read(fileBuffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows = xlsx.utils.sheet_to_json(sheet);
    return normalizeRows(rows);
  } else {
    return new Promise((resolve, reject) => {
      const results = [];
      const bufferStream = new stream.PassThrough();
      bufferStream.end(fileBuffer);

      bufferStream
        .pipe(csvParser())
        .on('data', (data) => results.push(data))
        .on('end', () => resolve(normalizeRows(results)))
        .on('error', (err) => reject(err));
    });
  }
};

const normalizeRows = (rows) => {
  return rows.map((row) => {
    const keys = Object.keys(row);
    const getVal = (...possibleKeys) => {
      for (const k of possibleKeys) {
        const found = keys.find((key) => key.trim().toLowerCase() === k.toLowerCase());
        if (found && row[found] !== undefined && row[found] !== null) {
          return String(row[found]).trim();
        }
      }
      return '';
    };

    return {
      companyName: getVal('companyName', 'company', 'company_name', 'organization'),
      contactName: getVal('contactName', 'name', 'contact', 'full_name', 'contact_name'),
      email: getVal('email', 'email_address', 'e-mail', 'mail'),
      phone: getVal('phone', 'phone_number', 'telephone', 'mobile'),
      website: getVal('website', 'domain', 'url', 'site'),
      linkedinUrl: getVal('linkedinUrl', 'linkedin', 'linkedin_profile', 'linkedin_url'),
      industry: getVal('industry', 'category', 'sector') || 'Technology',
      country: getVal('country', 'location', 'region') || 'United States',
      source: getVal('source') || 'CSV Import',
      notes: getVal('notes', 'comment', 'description') || '',
    };
  }).filter(lead => lead.email && lead.companyName);
};

export const exportLeadsToCSV = (leads) => {
  const fields = ['companyName', 'contactName', 'email', 'phone', 'website', 'linkedinUrl', 'industry', 'country', 'source', 'status', 'score', 'notes', 'createdDate'];
  const json2csvParser = new Json2CsvParser({ fields });
  return json2csvParser.parse(leads);
};

export const exportLeadsToExcel = (leads) => {
  const worksheet = xlsx.utils.json_to_sheet(leads);
  const workbook = xlsx.utils.book_new();
  xlsx.utils.book_append_sheet(workbook, worksheet, 'Leads');
  return xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' });
};
