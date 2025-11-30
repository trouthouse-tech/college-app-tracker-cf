import { College, CollegeScorecardSchool } from '../model';
import { generateFirebaseId, FIRESTORE_COLLECTIONS } from '../firebase/utils';

const mapOwnership = (ownership: number): College['ownership'] => {
  switch (ownership) {
    case 1:
      return 'public';
    case 2:
      return 'private-nonprofit';
    case 3:
      return 'private-for-profit';
    default:
      return undefined;
  }
};

export const transformScorecardToCollege = (school: CollegeScorecardSchool): College => {
  const now = Date.now();

  return {
    id: generateFirebaseId(FIRESTORE_COLLECTIONS.COLLEGES),
    scorecardId: school.id,
    name: school['school.name'],
    city: school['school.city'],
    state: school['school.state'],
    zip: school['school.zip'],
    website: school['school.school_url'],
    ownership: mapOwnership(school['school.ownership']),
    latitude: school['location.lat'],
    longitude: school['location.lon'],
    studentSize: school['latest.student.size'],
    undergradSize: school['latest.student.enrollment.undergrad_12_month'],
    admissionRate: school['latest.admissions.admission_rate.overall'],
    satAverageScore: school['latest.admissions.sat_scores.average.overall'],
    actCumulativeMidpoint: school['latest.admissions.act_scores.midpoint.cumulative'],
    tuitionInState: school['latest.cost.tuition.in_state'],
    tuitionOutOfState: school['latest.cost.tuition.out_of_state'],
    averageNetPrice: school['latest.cost.avg_net_price.overall'],
    completionRate: school['latest.completion.rate_suppressed.overall'],
    retentionRate: school['latest.student.retention_rate.overall.full_time'],
    medianEarnings: school['latest.earnings.10_yrs_after_entry.median'],
    createdAt: now,
    updatedAt: now,
    importedFromScorecard: true,
  };
};

