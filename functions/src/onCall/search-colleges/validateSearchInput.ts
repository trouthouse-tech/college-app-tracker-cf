import { SearchCollegesRequest } from './types';

export const validateSearchInput = (data: SearchCollegesRequest): void => {
  // Validate state code if provided
  if (data.state && data.state.length !== 2) {
    throw new Error('State must be a 2-letter code (e.g., CA, NY)');
  }

  // Validate pagination
  if (data.page !== undefined && (typeof data.page !== 'number' || data.page < 0)) {
    throw new Error('Page must be a non-negative number');
  }

  if (data.perPage !== undefined && (typeof data.perPage !== 'number' || data.perPage < 1 || data.perPage > 100)) {
    throw new Error('Per page must be between 1 and 100');
  }
};

