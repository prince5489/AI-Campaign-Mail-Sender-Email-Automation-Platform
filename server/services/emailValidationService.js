import dns from 'dns';
import { promisify } from 'util';

const resolveMx = promisify(dns.resolveMx);

// Known disposable email domains list
const DISPOSABLE_DOMAINS = new Set([
  'mailinator.com',
  'tempmail.com',
  '10minutemail.com',
  'guerrillamail.com',
  'throwawaymail.com',
  'trashmail.com',
  'sharklasers.com',
  'yopmail.com',
  'dispostable.com',
  'getairmail.com',
]);

/**
 * Validates a single email address using Regex, Disposable check, and MX Record resolution
 */
export const validateEmailAddress = async (email) => {
  if (!email || typeof email !== 'string') {
    return {
      email,
      status: 'Invalid',
      regexValid: false,
      isDisposable: false,
      mxValid: false,
      reason: 'Empty or invalid email input',
    };
  }

  const cleanEmail = email.trim().toLowerCase();
  
  // 1. Regex validation
  const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  const regexValid = regex.test(cleanEmail);

  if (!regexValid) {
    return {
      email: cleanEmail,
      status: 'Invalid',
      regexValid: false,
      isDisposable: false,
      mxValid: false,
      reason: 'Failed standard email syntax format check',
    };
  }

  const [username, domain] = cleanEmail.split('@');

  // 2. Disposable Email Check
  const isDisposable = DISPOSABLE_DOMAINS.has(domain);
  if (isDisposable) {
    return {
      email: cleanEmail,
      status: 'Risky',
      regexValid: true,
      isDisposable: true,
      mxValid: false,
      reason: 'Disposable temporary email domain detected',
    };
  }

  // 3. MX Record Validation
  let mxValid = false;
  try {
    const mxRecords = await resolveMx(domain);
    mxValid = mxRecords.some(record => Boolean(record.exchange));
  } catch (err) {
    mxValid = false;
  }

  let status = 'Valid';
  let reason = 'Email passed format and MX domain verification';

  if (!mxValid) {
    status = 'Risky';
    reason = 'MX record DNS resolution timed out or returned empty';
  }

  return {
    email: cleanEmail,
    status,
    regexValid,
    isDisposable,
    mxValid,
    reason,
  };
};

/**
 * Validates a list of contacts and removes duplicates
 */
export const validateAndCleanContactBatch = async (contacts, removeDuplicates = true) => {
  const seenEmails = new Set();
  const results = [];

  for (const contact of contacts) {
    if (typeof contact?.email !== 'string') continue;
    const cleanEmail = contact.email.trim().toLowerCase();

    if (removeDuplicates && seenEmails.has(cleanEmail)) {
      continue; // Skip duplicate in batch
    }
    seenEmails.add(cleanEmail);

    const validation = await validateEmailAddress(cleanEmail);
    if (!validation.regexValid) continue;
    results.push({
      name: String(contact.name || '').trim() || cleanEmail.split('@')[0],
      company: contact.company, website: contact.website, phone: contact.phone,
      country: contact.country, category: contact.category || 'Business',
      email: cleanEmail,
      status: validation.status,
      emailType: cleanEmail.includes('gmail') || cleanEmail.includes('yahoo') || cleanEmail.includes('hotmail') ? 'Personal' : 'Business',
      validationDetails: {
        regexValid: validation.regexValid,
        isDisposable: validation.isDisposable,
        mxValid: validation.mxValid,
        reason: validation.reason,
      },
    });
  }

  return results;
};
