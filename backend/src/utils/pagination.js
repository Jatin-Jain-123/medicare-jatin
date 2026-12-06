import { z } from 'zod';

export const DEFAULT_PAGE_SIZE = 10;

/** Shared query-string fields for every list endpoint (R10). */
export const paginationQuery = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(DEFAULT_PAGE_SIZE),
};

export const toSkipTake = ({ page, limit }) => ({ skip: (page - 1) * limit, take: limit });

export const paged = (items, total, { page, limit }) => ({
  items,
  pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
});

/** Prisma filter for a case-insensitive partial match. */
export const ilike = (q) => ({ contains: q, mode: 'insensitive' });
