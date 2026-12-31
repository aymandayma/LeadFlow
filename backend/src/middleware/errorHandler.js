export function notFoundHandler(_req, res) {
  return res.status(404).json({
    error: 'API route not found.',
  });
}

export function errorHandler(err, _req, res, _next) {
  if (err?.type === 'entity.parse.failed' || err instanceof SyntaxError) {
    return res.status(400).json({
      error: 'Invalid JSON in request body.',
    });
  }

  console.error('[LeadFlow API Error]', err?.message || err);

  return res.status(500).json({
    error: 'An unexpected server error occurred. Please try again.',
  });
}
