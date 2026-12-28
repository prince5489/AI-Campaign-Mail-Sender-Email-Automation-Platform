import Lead from '../models/Lead.js';
import Activity from '../models/Activity.js';
import EmailLog from '../models/EmailLog.js';
import { parseCSVOrExcelBuffer, exportLeadsToCSV, exportLeadsToExcel } from '../services/csvService.js';
import { generateLeadAISummary } from '../services/aiService.js';

// Calculate Lead Score dynamically based on completeness & parameters
const calculateScore = (leadData) => {
  let score = 40;
  if (leadData.email) score += 15;
  if (leadData.phone) score += 10;
  if (leadData.linkedinUrl) score += 15;
  if (leadData.website) score += 10;
  if (leadData.industry && leadData.industry !== 'Other') score += 10;
  return Math.min(score, 100);
};

export const getLeads = async (req, res, next) => {
  try {
    const { search, status, source, industry, sort, page = 1, limit = 50, kanban } = req.query;

    const query = { userId: req.user._id };

    if (search) {
      query.$or = [
        { companyName: { $regex: String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } },
        { contactName: { $regex: String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } },
        { email: { $regex: String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } },
        { industry: { $regex: String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } },
      ];
    }

    if (status && status !== 'All') {
      query.status = status;
    }
    if (source && source !== 'All') {
      query.source = source;
    }
    if (industry && industry !== 'All') {
      query.industry = industry;
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'score_desc') sortOption = { score: -1 };
    if (sort === 'score_asc') sortOption = { score: 1 };
    if (sort === 'name_asc') sortOption = { contactName: 1 };
    if (sort === 'company_asc') sortOption = { companyName: 1 };
    if (sort === 'oldest') sortOption = { createdAt: 1 };

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);

    const totalLeads = await Lead.countDocuments(query);
    const leads = await Lead.find(query)
      .sort(sortOption)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    if (kanban === 'true') {
      const grouped = {
        New: [],
        Pending: [],
        Sent: [],
        Replied: [],
        Converted: [],
      };
      const allLeads = await Lead.find(query).sort(sortOption);
      allLeads.forEach((lead) => {
        if (grouped[lead.status]) {
          grouped[lead.status].push(lead);
        } else {
          grouped.New.push(lead);
        }
      });
      return res.json({ kanban: grouped, totalLeads });
    }

    res.json({
      leads,
      totalLeads,
      page: pageNum,
      totalPages: Math.ceil(totalLeads / limitNum),
    });
  } catch (error) {
    next(error);
  }
};

export const getLeadById = async (req, res, next) => {
  try {
    const lead = await Lead.findOne({ _id: req.params.id, userId: req.user._id });
    if (!lead) return res.status(404).json({ message: 'Lead not found' });

    const activities = await Activity.find({ leadId: lead._id }).sort({ timestamp: -1 });
    const emailLogs = await EmailLog.find({ leadId: lead._id }).sort({ createdAt: -1 });
    const aiSummary = await generateLeadAISummary(lead);

    res.json({ lead, activities, emailLogs, aiSummary });
  } catch (error) {
    next(error);
  }
};

export const createLead = async (req, res, next) => {
  try {
    const { companyName, contactName, email, phone, website, linkedinUrl, industry, country, source, status, notes, tags } = req.body;

    if (!companyName || !contactName || !email) {
      return res.status(400).json({ message: 'Company name, Contact name, and Email are required' });
    }

    // Duplicate check
    const existing = await Lead.findOne({ userId: req.user._id, email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({
        message: `Lead with email '${email}' already exists (${existing.companyName})`,
        duplicateId: existing._id,
      });
    }

    const score = calculateScore(req.body);

    const lead = await Lead.create({ userId: req.user._id,
      companyName,
      contactName,
      email: email.toLowerCase(),
      phone: phone || '',
      website: website || '',
      linkedinUrl: linkedinUrl || '',
      industry: industry || 'Technology',
      country: country || 'United States',
      source: source || 'Manual',
      status: status || 'New',
      score,
      notes: notes || '',
      tags: tags || [],
    });

    await Activity.create({
      leadId: lead._id,
      type: 'Lead Created',
      description: `Created lead ${lead.contactName} at ${lead.companyName} via ${lead.source}`,
    });

    res.status(201).json(lead);
  } catch (error) {
    next(error);
  }
};

export const updateLead = async (req, res, next) => {
  try {
    const lead = await Lead.findOne({ _id: req.params.id, userId: req.user._id });
    if (!lead) return res.status(404).json({ message: 'Lead not found' });

    const oldStatus = lead.status;
    for (const field of ['companyName','contactName','email','phone','website','linkedinUrl','industry','country','source','status','notes','tags']) {
      if (Object.hasOwn(req.body, field)) lead.set(field,req.body[field]);
    }
    lead.score = calculateScore(lead);

    const updated = await lead.save();

    if (oldStatus !== updated.status) {
      await Activity.create({
        leadId: updated._id,
        type: updated.status === 'Converted' ? 'Converted' : 'Note Added',
        description: `Lead status updated from ${oldStatus} to ${updated.status}`,
      });
    }

    res.json(updated);
  } catch (error) {
    next(error);
  }
};

export const deleteLead = async (req, res, next) => {
  try {
    const lead = await Lead.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!lead) return res.status(404).json({ message: 'Lead not found' });
    res.json({ message: 'Lead removed successfully', id: req.params.id });
  } catch (error) {
    next(error);
  }
};

export const bulkDeleteLeads = async (req, res, next) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ message: 'No lead IDs provided for bulk delete' });
    }
    await Lead.deleteMany({ userId: req.user._id, _id: { $in: ids } });
    res.json({ message: `Successfully deleted ${ids.length} leads` });
  } catch (error) {
    next(error);
  }
};

export const importLeads = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a valid CSV or Excel file' });
    }

    const parsedRows = await parseCSVOrExcelBuffer(req.file.buffer, req.file.mimetype, req.file.originalname);
    
    let createdCount = 0;
    let skippedDuplicates = 0;

    for (const row of parsedRows) {
      const existing = await Lead.findOne({ userId: req.user._id, email: row.email.toLowerCase() });
      if (existing) {
        skippedDuplicates++;
        continue;
      }

      const score = calculateScore(row);
      const newLead = await Lead.create({ userId: req.user._id,
        ...row,
        email: row.email.toLowerCase(),
        score,
      });

      await Activity.create({
        leadId: newLead._id,
        type: 'Lead Created',
        description: `Imported via CSV (${req.file.originalname})`,
      });

      createdCount++;
    }

    res.json({
      message: `Import complete: ${createdCount} leads added, ${skippedDuplicates} duplicates skipped.`,
      createdCount,
      skippedDuplicates,
    });
  } catch (error) {
    next(error);
  }
};

export const exportLeads = async (req, res, next) => {
  try {
    const { format = 'csv', ids } = req.query;
    let query = { userId: req.user._id };
    if (ids) {
      const idArray = ids.split(',');
      query._id = { $in: idArray };
    }

    const leads = await Lead.find(query).lean();

    if (format === 'excel' || format === 'xlsx') {
      const buffer = exportLeadsToExcel(leads);
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename="leads_export.xlsx"');
      return res.send(buffer);
    } else {
      const csv = exportLeadsToCSV(leads);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="leads_export.csv"');
      return res.send(csv);
    }
  } catch (error) {
    next(error);
  }
};
