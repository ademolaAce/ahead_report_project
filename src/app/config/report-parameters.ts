export interface ReportParameterConfig {
  label: string;
  controlName: string;
  type: 'text' | 'number' | 'date' | 'select';
  endpoint?: string;
}

export const REPORT_PARAMETER_MAP: Record<string, ReportParameterConfig> = {
  OfficeIdSelectOne: {
    label: 'Office',
    controlName: 'officeId',
    type: 'select',
    endpoint: 'offices',
  },

  loanOfficerIdSelectAll: {
    label: 'Loan Officer',
    controlName: 'loanOfficerId',
    type: 'select',
    endpoint: 'staff',
  },

  currencyIdSelectAll: {
    label: 'Currency',
    controlName: 'currencyId',
    type: 'select',
    endpoint: 'runreports/currencyIdSelectAll?parameterType=true',
  },

  loanProductIdSelectAll: {
    label: 'Loan Product',
    controlName: 'loanProductId',
    type: 'select',
    endpoint: 'loanproducts',
  },

  loanPurposeIdSelectAll: {
    label: 'Loan Purpose',
    controlName: 'loanPurposeId',
    type: 'select',
    endpoint: 'loanpurposes',
  },

  fundIdSelectAll: {
    label: 'Fund',
    controlName: 'fundId',
    type: 'select',
    endpoint: 'funds',
  },

  parTypeSelect: {
    label: 'PAR Type',
    controlName: 'parType',
    type: 'select',
    endpoint: 'par-types',
  },
};
