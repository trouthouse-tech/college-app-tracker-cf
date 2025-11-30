import { CollegeSearchParams, CollegeScorecardResponse } from '../model';
import { buildQueryUrl } from './buildQueryUrl';

export const fetchCollegesFromScorecard = async (
  apiKey: string,
  params: CollegeSearchParams
): Promise<CollegeScorecardResponse> => {
  const url = buildQueryUrl(apiKey, params);

  const response = await fetch(url);

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`College Scorecard API error: ${response.status} - ${errorText}`);
  }

  const data = await response.json() as CollegeScorecardResponse;
  return data;
};

