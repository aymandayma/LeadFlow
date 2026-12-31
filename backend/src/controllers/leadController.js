import {
  findAllLeads,
  findLeadById,
  insertLead,
  updateLeadById,
  deleteLeadById,
  findLeadsPage,
  findDuplicateLead,
  isUniqueConstraintError,
} from '../models/leadModel.js';
import {
  ALLOWED_STATUSES,
  ALLOWED_FOLLOW_UP_FILTERS,
  parseLeadId,
  validateLeadPayload,
} from '../utils/validation.js';

export function getLeads(req, res, next) {
  try {
    const { search = '', status = 'All', followUp = '' } = req.query;
    const pageRaw = String(req.query.page ?? '1').trim();
    const limitRaw = String(req.query.limit ?? '10').trim();
    if (!/^\d+$/.test(pageRaw) || !/^\d+$/.test(limitRaw)) {
      return res.status(400).json({ error: 'Page and limit must be positive integers.' });
    }
    const parsedPage = Number.parseInt(pageRaw, 10);
    const parsedLimit = Number.parseInt(limitRaw, 10);
    if (!Number.isInteger(parsedPage) || parsedPage < 1) {
      return res.status(400).json({ error: 'Page must be a positive integer.' });
    }
    const supportedPageSizes = [5, 10, 25, 50];
    if (!Number.isInteger(parsedLimit) || !supportedPageSizes.includes(parsedLimit)) {
      return res.status(400).json({
        error: 'Limit must be one of: 5, 10, 25, 50.',
      });
    }

    const trimmedStatus = typeof status === 'string' ? status.trim() : '';
    if (
      trimmedStatus &&
      trimmedStatus.toLowerCase() !== 'all' &&
      !ALLOWED_STATUSES.includes(trimmedStatus)
    ) {
      return res.status(400).json({
        error: `Invalid status filter. Allowed values: All, ${ALLOWED_STATUSES.join(', ')}.`,
      });
    }

    const trimmedFollowUp = typeof followUp === 'string' ? followUp.trim().toLowerCase() : '';
    const validAliases = ['all', 'due_today', 'unscheduled', 'completed', ...ALLOWED_FOLLOW_UP_FILTERS];
    if (trimmedFollowUp && !validAliases.includes(trimmedFollowUp)) {
      return res.status(400).json({
        error: `Invalid followUp filter. Allowed values: ${ALLOWED_FOLLOW_UP_FILTERS.join(', ')}.`,
      });
    }

    const result = findLeadsPage({
      page: parsedPage,
      limit: parsedLimit,
      search,
      status: trimmedStatus || 'All',
      followUp: trimmedFollowUp,
    });
    const totalPages = Math.ceil(result.totalRecords / parsedLimit);
    const currentPage = totalPages === 0 ? 1 : Math.min(parsedPage, totalPages);
    if (currentPage !== parsedPage) {
      const adjusted = findLeadsPage({
        page: currentPage,
        limit: parsedLimit,
        search,
        status: trimmedStatus || 'All',
        followUp: trimmedFollowUp,
      });
      result.data = adjusted.data;
    }
    return res.json({
      data: result.data,
      count: result.data.length,
      pagination: {
        currentPage,
        pageSize: parsedLimit,
        totalRecords: result.totalRecords,
        totalPages,
        hasNextPage: currentPage < totalPages,
        hasPreviousPage: currentPage > 1,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export function getLead(req, res, next) {
  try {
    const id = parseLeadId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'Invalid lead ID. Must be a positive integer.' });
    }

    const lead = findLeadById(id);
    if (!lead) {
      return res.status(404).json({ error: 'Lead not found.' });
    }

    return res.json({ data: lead });
  } catch (err) {
    return next(err);
  }
}

export function createLead(req, res, next) {
  try {
    const validation = validateLeadPayload(req.body);
    if (!validation.isValid) {
      return res.status(400).json({
        error: 'Validation failed.',
        details: validation.errors,
      });
    }

    const duplicate = findDuplicateLead(validation.data);
    if (duplicate) {
      return res.status(409).json({
        error: 'A lead with this email address or phone number already exists.',
        code: 'DUPLICATE_LEAD',
      });
    }

    try {
      const created = insertLead(validation.data);
      return res.status(201).json({
        message: 'Lead created successfully.',
        data: created,
      });
    } catch (err) {
      if (isUniqueConstraintError(err)) {
        return res.status(409).json({
          error: 'A lead with this email address or phone number already exists.',
          code: 'DUPLICATE_LEAD',
        });
      }
      throw err;
    }
  } catch (err) {
    return next(err);
  }
}

export function updateLead(req, res, next) {
  try {
    const id = parseLeadId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'Invalid lead ID. Must be a positive integer.' });
    }

    const existing = findLeadById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Lead not found.' });
    }

    const validation = validateLeadPayload(req.body, existing);
    if (!validation.isValid) {
      return res.status(400).json({
        error: 'Validation failed.',
        details: validation.errors,
      });
    }

    const duplicate = findDuplicateLead(validation.data, id);
    if (duplicate) {
      return res.status(409).json({
        error: 'A lead with this email address or phone number already exists.',
        code: 'DUPLICATE_LEAD',
      });
    }

    try {
      const updated = updateLeadById(id, validation.data);
      return res.json({
        message: 'Lead updated successfully.',
        data: updated,
      });
    } catch (err) {
      if (isUniqueConstraintError(err)) {
        return res.status(409).json({
          error: 'A lead with this email address or phone number already exists.',
          code: 'DUPLICATE_LEAD',
        });
      }
      throw err;
    }
  } catch (err) {
    return next(err);
  }
}

export function deleteLead(req, res, next) {
  try {
    const id = parseLeadId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'Invalid lead ID. Must be a positive integer.' });
    }

    const deleted = deleteLeadById(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Lead not found.' });
    }

    return res.json({
      message: 'Lead deleted successfully.',
      data: { id },
    });
  } catch (err) {
    return next(err);
  }
}
