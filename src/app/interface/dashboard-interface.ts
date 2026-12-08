import { ReportInterface } from "./report-interface";

export interface DashboardInterface {
  data: ReportInterface;
  message?: string;
  success: boolean;
}