export type CollegeScorecardMetadata = {
  total: number;
  page: number;
  per_page: number;
};

export type CollegeScorecardSchool = {
  id: number;
  'school.name': string;
  'school.city': string;
  'school.state': string;
  'school.zip': string;
  'school.school_url': string;
  'school.ownership': number;
  'location.lat': number;
  'location.lon': number;
  'latest.student.size': number;
  'latest.student.enrollment.undergrad_12_month': number;
  'latest.admissions.admission_rate.overall': number;
  'latest.admissions.sat_scores.average.overall': number;
  'latest.admissions.act_scores.midpoint.cumulative': number;
  'latest.cost.tuition.in_state': number;
  'latest.cost.tuition.out_of_state': number;
  'latest.cost.avg_net_price.overall': number;
  'latest.completion.rate_suppressed.overall': number;
  'latest.student.retention_rate.overall.full_time': number;
  'latest.earnings.10_yrs_after_entry.median': number;
};

export type CollegeScorecardResponse = {
  metadata: CollegeScorecardMetadata;
  results: CollegeScorecardSchool[];
};

