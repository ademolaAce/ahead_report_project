export interface ReportParameterConfig {
  label: string;
  controlName: string;
  type: 'text' | 'number' | 'date' | 'select';
  endpoint?: string;
  required?: boolean;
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
    endpoint: 'currencies',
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
    endpoint: 'runreports/loanPurposeIdSelectAll?parameterType=true',
},

  fundIdSelectAll: {
    label: 'Fund',
    controlName: 'fundId',
    type: 'select',
    endpoint: 'funds',
  },

  SelectGLAccountNO: {
    label: 'GL Account',
    controlName: 'glAccountNo',
    type: 'select',
    endpoint: 'runreports/SelectGLAccountNO?parameterType=true'
},

  parTypeSelect: {
    label: 'PAR Type',
    controlName: 'parType',
    type: 'select',
    endpoint: 'runreports/parTypeSelect?parameterType=true',
},
  startDateSelect: {
  label: 'Start Date',
  controlName: 'startDate',
  type: 'date'
},

  endDateSelect: {
  label: 'End Date',
  controlName: 'endDate',
  type: 'date'
},

  fromDate: {
    label: 'From Date',
    controlName: 'fromDate',
    type: 'date'
  },

  toDate: {
    label: 'To Date',
    controlName: 'toDate',
    type: 'date'
  },

  asOnDate: {
    label: 'As On Date',
    controlName: 'asOnDate',
    type: 'date'
  },

  clientIdSelectOne: {
    label: 'Client',
    controlName: 'clientId',
    type: 'select',
    endpoint: 'clients'
  },

  groupIdSelectOne: {
    label: 'Group',
    controlName: 'groupId',
    type: 'select',
    endpoint: 'groups'
  },

  savingsProductIdSelectOne: {
    label: 'Savings Product',
    controlName: 'savingsProductId',
    type: 'select',
    endpoint: 'savingsproducts'
  },

  staffIdSelectOne: {
    label: 'Staff',
    controlName: 'staffId',
    type: 'select',
    endpoint: 'staff'
  },

  officeIdSelectAll: {
    label: 'Office',
    controlName: 'officeId',
    type: 'select',
    endpoint: 'offices'
  },

  yesNo: {
    label: 'Yes / No',
    controlName: 'yesNo',
    type: 'select'
  },

  text: {
    label: 'Text',
    controlName: 'text',
    type: 'text'
  },

  amount: {
    label: 'Amount',
    controlName: 'amount',
    type: 'number'
  }

};
