export function pageQuery(query, options) {
  const { page, limit } = options;
  if (page === undefined && limit === undefined) return query;
  const number = typeof page === 'string' ? Number.parseInt(page, 10) : 1;
  const size = typeof limit === 'string' ? Number.parseInt(limit, 10) : 50;
  const pageNumber = Math.min(10000, Math.max(1, number || 1));
  const pageSize = Math.min(100, Math.max(1, size || 50));
  return query.skip((pageNumber - 1) * pageSize).limit(pageSize);
}
