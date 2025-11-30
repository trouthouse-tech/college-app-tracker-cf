export type SeedAllCollegesRequest = {
  stateFilter?: string;
  batchSize?: number;
};

export type SeedAllCollegesResponse = {
  success: boolean;
  message?: string;
  data?: {
    totalFromApi: number;
    totalImported: number;
    totalSkipped: number;
    pagesProcessed: number;
  };
};

