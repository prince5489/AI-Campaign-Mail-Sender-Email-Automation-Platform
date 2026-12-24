import Contact from '../models/Contact.js';
import { validateAndCleanContactBatch, validateEmailAddress } from '../services/emailValidationService.js';
import { extractEmailsFromWebsite } from '../services/leadDiscoveryService.js';
import { classifyContactAI } from '../services/aiService.js';

// Get All Contacts with pagination, search & multi-filter
export const getContacts = async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const { search, category, emailType, status, tag } = req.query;

    const query = {};
    if (req.user?._id) {
      query.userId = req.user._id;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
      ];
    }

    if (category && category !== 'All') {
      query.category = category;
    }

    if (emailType && emailType !== 'All') {
      query.emailType = emailType;
    }

    if (status && status !== 'All') {
      query.status = status;
    }

    if (tag) {
      query.tags = tag;
    }

    const total = await Contact.countDocuments(query);
    const contacts = await Contact.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      contacts,
      page,
      pages: Math.ceil(total / limit),
      total,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create Contact
export const createContact = async (req, res) => {
  try {
    const { name, email, phone, company, website, country, linkedIn, source, category, tags, notes } = req.body;

    const validation = await validateEmailAddress(email);
    
    const contact = await Contact.create({
      name: name || email.split('@')[0],
      email: validation.email,
      phone: phone || '',
      company: company || '',
      website: website || '',
      country: country || 'United States',
      linkedIn: linkedIn || '',
      source: source || 'Manual',
      category: category || 'Business',
      emailType: validation.email.includes('gmail') || validation.email.includes('yahoo') ? 'Personal' : 'Business',
      status: validation.status,
      validationDetails: {
        regexValid: validation.regexValid,
        isDisposable: validation.isDisposable,
        mxValid: validation.mxValid,
        reason: validation.reason,
      },
      tags: tags || [],
      notes: notes || '',
      userId: req.user?._id,
    });

    res.status(201).json(contact);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update Contact
export const updateContact = async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }

    Object.assign(contact, req.body);
    const updated = await contact.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete Contact
export const deleteContact = async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }

    await contact.deleteOne();
    res.json({ message: 'Contact removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Bulk Delete Contacts
export const bulkDeleteContacts = async (req, res) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ message: 'Please provide an array of contact IDs' });
    }

    await Contact.deleteMany({ _id: { $in: ids } });
    res.json({ message: `Successfully deleted ${ids.length} contacts` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// CSV Upload & Batch Import with Format Validation & Deduplication
export const importCSVContacts = async (req, res) => {
  try {
    const { contacts, removeDuplicates = true } = req.body;
    if (!Array.isArray(contacts) || contacts.length === 0) {
      return res.status(400).json({ message: 'No contacts provided for import' });
    }

    const cleanedBatch = await validateAndCleanContactBatch(contacts);

    let finalToInsert = cleanedBatch;
    if (removeDuplicates && req.user?._id) {
      const existingEmails = new Set(
        (await Contact.find({ userId: req.user._id }).select('email')).map((c) => c.email)
      );
      finalToInsert = cleanedBatch.filter((c) => !existingEmails.has(c.email));
    }

    const docs = finalToInsert.map((item) => ({
      ...item,
      source: item.source || 'CSV Upload',
      userId: req.user?._id,
    }));

    const inserted = await Contact.insertMany(docs);

    res.json({
      success: true,
      importedCount: inserted.length,
      skippedDuplicates: cleanedBatch.length - inserted.length,
      contacts: inserted,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Extract Emails from Target Website
export const extractEmailsController = async (req, res) => {
  try {
    const { website } = req.body;
    if (!website) {
      return res.status(400).json({ message: 'Website URL is required' });
    }

    const result = await extractEmailsFromWebsite(website);
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Batch AI Classification of Contacts
export const batchClassifyContacts = async (req, res) => {
  try {
    const { contactIds } = req.body;
    const contacts = await Contact.find({ _id: { $in: contactIds } });

    const updated = [];
    for (const c of contacts) {
      const category = await classifyContactAI({
        company: c.company,
        email: c.email,
        website: c.website,
      });
      c.category = category;
      await c.save();
      updated.push(c);
    }

    res.json({ success: true, updatedCount: updated.length, contacts: updated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
