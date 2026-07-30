export interface ReportInterface {
  id: number;
  reportName: string;
  reportType: string;
  reportCategory: string;
  description: string;
  coreReport: boolean;
  useReport: boolean;
  reportParameters: ReportParameter[];
}

export interface ReportParameter {
  id: number;
  parameterId: number;
  parameterName: string;
}