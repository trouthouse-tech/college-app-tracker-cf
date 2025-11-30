import { CollegeSearchParams } from '../model';
import { COLLEGE_SCORECARD_BASE_URL, DEFAULT_FIELDS, DEFAULT_PER_PAGE, MAX_PER_PAGE } from './config';

export const buildQueryUrl = (apiKey: string, params: CollegeSearchParams): string => {
  const queryParams = new URLSearchParams();

  // API key is required
  queryParams.append('api_key', apiKey);

  // Add search filters
  if (params.name) {
    queryParams.append('school.name', params.name);
  }

  if (params.state) {
    queryParams.append('school.state', params.state);
  }

  if (params.city) {
    queryParams.append('school.city', params.city);
  }

  // Geographic filtering
  if (params.zip) {
    queryParams.append('zip', params.zip);
    if (params.distance) {
      queryParams.append('distance', params.distance);
    }
  }

  // Pagination
  const page = params.page ?? 0;
  const perPage = Math.min(params.perPage ?? DEFAULT_PER_PAGE, MAX_PER_PAGE);
  queryParams.append('page', page.toString());
  queryParams.append('per_page', perPage.toString());

  // Sorting
  if (params.sort) {
    queryParams.append('sort', params.sort);
  }

  // Fields to return
  const fields = params.fields ?? DEFAULT_FIELDS;
  queryParams.append('fields', fields.join(','));

  return `${COLLEGE_SCORECARD_BASE_URL}?${queryParams.toString()}`;
};

