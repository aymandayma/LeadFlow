const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, { status = 0, details = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

async function request(path, options = {}) {
  const url = `${API_BASE_URL}${path}`;
  let response;

  try {
    response = await fetch(url, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(options.headers || {}),
      },
    });
  } catch {
    throw new ApiError(
      'Unable to reach the LeadFlow backend server. Please make sure it is running on port 5000.',
      { status: 0 }
    );
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message =
      payload?.error ||
      `Request failed with status ${response.status}.`;
    throw new ApiError(message, {
      status: response.status,
      details: payload?.details || null,
    });
  }

  return payload;
}

export async function checkHealth() {
  return request('/health');
}

export async function getLeads({
  page = 1,
  limit = 10,
  search = '',
  status = 'All',
  followUp = '',
} = {}) {
  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('limit', String(limit));
  if (search && search.trim()) params.set('search', search.trim());
  if (status && status !== 'All') params.set('status', status);
  if (followUp && followUp !== 'all') params.set('followUp', followUp);

  const query = params.toString();
  const result = await request(`/leads${query ? `?${query}` : ''}`);
  return {
    data: Array.isArray(result?.data) ? result.data : [],
    pagination: result?.pagination || {
      currentPage: 1,
      pageSize: limit,
      totalRecords: 0,
      totalPages: 0,
      hasNextPage: false,
      hasPreviousPage: false,
    },
  };
}

export async function getLeadById(id) {
  const result = await request(`/leads/${encodeURIComponent(id)}`);
  return result?.data || null;
}

export async function createLead(lead) {
  const result = await request('/leads', {
    method: 'POST',
    body: JSON.stringify(lead),
  });
  return result?.data || null;
}

export async function updateLead(id, lead) {
  const result = await request(`/leads/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(lead),
  });
  return result?.data || null;
}

export async function deleteLead(id) {
  const result = await request(`/leads/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  return result?.data || { id };
}

export async function getDashboardStats() {
  const result = await request('/dashboard/stats');
  return (
    result?.data || {
      totalLeads: 0,
      newLeads: 0,
      contactedLeads: 0,
      overdueFollowUps: 0,
      dueTodayFollowUps: 0,
      wonLeads: 0,
      lostLeads: 0,
    }
  );
}
