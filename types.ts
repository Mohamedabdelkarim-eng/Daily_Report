
export interface ReportData {
  id: string;
  district: string;
  status: 'منجز' | 'غير منجز' | 'إعادة وضع مفتوح';
  source: 'صباح' | 'مساء';
  time: string;
}

export interface DashboardStats {
  totalIncoming: number;
  receivedFromEvening: number;
  uncompleted: number;
  completed: number;
  openResetReports: number;
  districtDistribution: { name: string; value: number }[];
}

export interface NeighborhoodData {
  name: string;
  count: number;
}
