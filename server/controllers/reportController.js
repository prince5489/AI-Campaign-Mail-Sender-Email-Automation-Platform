import { statistics } from './analyticsController.js';

export async function getReports(req, res, next) {
  const period = req.query.period || 'Weekly';
  if (!['Daily', 'Weekly', 'Monthly'].includes(period)) return res.sendStatus(400);
  try { res.json(await statistics(req.user._id, period)); } catch (error) { next(error); }
}
