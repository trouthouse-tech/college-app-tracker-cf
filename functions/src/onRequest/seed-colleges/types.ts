export type SeedCollegesRequest = {
  page?: number;
  perPage?: number;
  stateFilter?: string;
  dryRun?: boolean;
};

export type SeedCollegesResponse = {
  success: boolean;
  message?: string;
  data?: {
    totalFromApi: number;
    collegesImported: number;
    collegesSkipped: number;
    currentPage: number;
    hasMorePages: boolean;
  };
};

