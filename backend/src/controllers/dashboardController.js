import { computeDashboardStats } from '../models/leadModel.js';

export function getDashboardStats(_req, res, next) {
  try {
    const data = computeDashboardStats();
    return res.json({ data });
  } catch (err) {
    return next(err);
  }
}
