import { CollegeScorecardSchool } from '../../model';

export type ImportCollegeRequest = {
  scorecardData: CollegeScorecardSchool;
};

export type ImportCollegeResponse = {
  success: boolean;
  message?: string;
  collegeId?: string;
};
