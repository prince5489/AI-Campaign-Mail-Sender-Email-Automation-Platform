import Contact from '../models/Contact.js';
import Campaign from '../models/Campaign.js';
import EmailLog from '../models/EmailLog.js';

const percent = (n, total) => total ? Math.round(1000 * n / total) / 10 : 0;
const sent = { $in: ['$status', ['Sent', 'Delivered', 'Opened', 'Clicked']] };
const opened = { $in: ['$status', ['Opened', 'Clicked']] };
const countIf = condition => ({ $sum: { $cond: [condition, 1, 0] } });

export async function statistics(userId, period) {
  const now = new Date();
  const days = { Daily: 1, Weekly: 7, Monthly: 30 }[period];
  const range = days ? { $gte: new Date(now.getTime() - days * 86400000) } : null;
  const contacts = range ? { userId, createdAt: range } : { userId };
  const group = {
    sent: countIf(sent), opened: countIf(opened),
    clicked: countIf({ $eq: ['$status', 'Clicked'] }),
    bounced: countIf({ $eq: ['$status', 'Bounced'] }),
    attempts: { $sum: 1 },
  };
  const [totals, business, campaigns, logs, countries, domains] = await Promise.all([
    Contact.countDocuments(contacts),
    Contact.countDocuments({ ...contacts, emailType: 'Business' }),
    Campaign.find({ userId }).select('name stats status createdAt').sort({ createdAt: -1 }).lean(),
    EmailLog.aggregate([
      { $match: range ? { userId, sentAt: range } : { userId } },
      { $group: { _id: { date: { $dateToString: { date: '$sentAt', format: '%Y-%m-%d' } }, campaign: '$campaignId' }, ...group } },
    ]),
    ...['$country', { $arrayElemAt: [{ $split: ['$email', '@'] }, 1] }].map(field =>
      Contact.aggregate([{ $match: contacts }, { $group: { _id: field, count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } }, { $limit: 5 }]))
  ]);
  const breakdown = (rows, key) => rows.map(({ _id, count }) => ({
    [key]: _id || 'Unknown', count, percentage: percent(count, totals)
  }));
  function summarize(rows) {
    const result = { sent: 0, opened: 0, clicked: 0, bounced: 0, attempts: 0 };
    for (const row of rows) for (const k of Object.keys(result)) result[k] += row[k];
    return result;
  }
  const all = summarize(logs);
  const trend = monthly => Array.from({ length: monthly ? 6 : 7 }, (_, i) => {
    const date = new Date(now);
    if (monthly) date.setUTCMonth(now.getUTCMonth() - 5 + i, 1);
    else date.setUTCDate(now.getUTCDate() - 6 + i);
    const unit = monthly ? 'month' : 'day';
    const prefix = date.toISOString().slice(0, monthly ? 7 : 10);
    return {
      [unit]: date.toLocaleDateString('en-US', { [monthly ? 'month' : 'weekday']: 'short', timeZone: 'UTC' }),
      ...summarize(logs.filter(row => row._id.date?.startsWith(prefix)))
    };
  });
  const bestCampaign = campaigns.filter(c => c.stats.sent > 0)
    .sort((a,b) => b.stats.opened / b.stats.sent - a.stats.opened / a.stats.sent)[0] || null;
  const metrics = {
    totalContacts: totals, businessEmails: business, personalEmails: totals - business,
    totalCampaigns: campaigns.length, emailsSent: all.sent,
    openRate: percent(all.opened, all.sent), clickRate: percent(all.clicked, all.sent),
    bounceRate: percent(all.bounced, all.attempts), successRate: percent(all.sent, all.attempts)
  };
  const topCountries = breakdown(countries, 'country');
  const topDomains = breakdown(domains, 'domain');
  if (period) {
    const campaignsSummary = campaigns.flatMap(c => {
      const stats = summarize(logs.filter(row => c._id.equals(row._id.campaign)));
      if (!stats.attempts && c.createdAt < range.$gte) return [];
      return [{ name: c.name, sent: stats.sent, openRate: percent(stats.opened, stats.sent) }];
    });
    return { title: period + ' EmailPro AI Performance Report', period, generatedAt: now,
      metrics: { ...metrics, topCountries, topDomains, campaignsSummary } };
  }
  return { metrics, weeklyData: trend(false), monthlyData: trend(true), recentCampaigns: campaigns.slice(0,5), bestCampaign, topCountries, topDomains };
}

export async function getDashboardAnalytics(req, res, next) {
  try { res.json(await statistics(req.user._id)); } catch (error) { next(error); }
}
