export const COLLEGE_SCORECARD_BASE_URL = 'https://api.data.gov/ed/collegescorecard/v1/schools';

export const DEFAULT_FIELDS = [
  'id',
  'school.name',
  'school.city',
  'school.state',
  'school.zip',
  'school.school_url',
  'school.ownership',
  'location.lat',
  'location.lon',
  'latest.student.size',
  'latest.student.enrollment.undergrad_12_month',
  'latest.admissions.admission_rate.overall',
  'latest.admissions.sat_scores.average.overall',
  'latest.admissions.act_scores.midpoint.cumulative',
  'latest.cost.tuition.in_state',
  'latest.cost.tuition.out_of_state',
  'latest.cost.avg_net_price.overall',
  'latest.completion.rate_suppressed.overall',
  'latest.student.retention_rate.overall.full_time',
  'latest.earnings.10_yrs_after_entry.median',
];

export const DEFAULT_PER_PAGE = 20;
export const MAX_PER_PAGE = 100;

