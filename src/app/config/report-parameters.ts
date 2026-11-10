export interface ReportParameterConfig {
  label: string;
  controlName?: string;
  type: 'text' | 'number' | 'date' | 'select';
  endpoint?: string;
  required?: boolean;
  apiParameterName?: string;
}

export const REPORT_PARAMETER_MAP: Record<string, ReportParameterConfig> = {

  OfficeIdSelectOne: {
    label: 'Office',
    apiParameterName: 'officeId',
    controlName: 'selectOffice',
    type: 'select',
    endpoint: 'offices',
    required: true
  },

  branch: {
    label: 'Branch',
    controlName: 'branch',
    apiParameterName: 'branch',
    type: 'select',
    endpoint: 'offices',
  },

  officeIdSelectAll: {
    label: 'Office',
    controlName: 'selectOffice',
    type: 'select',
    endpoint: 'offices'
  },

  loanOfficerIdSelectAll: {
    label: 'Loan Officer',
    controlName: 'loanOfficerId',
    type: 'select',
    endpoint: 'staff'
  },

  staffIdSelectOne: {
    label: 'Staff',
    controlName: 'staffId',
    type: 'select',
    endpoint: 'staff'
  },

  clientIdSelectOne: {
    label: 'Client',
    controlName: 'clientId',
    type: 'select',
    endpoint: 'clients'
  },

  clientIdSelectAll: {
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

  groupIdSelectAll: {
    label: 'Group',
    controlName: 'groupId',
    type: 'select',
    endpoint: 'groups'
  },

  centerIdSelectOne: {
    label: 'Center',
    controlName: 'centerId',
    type: 'select',
    endpoint: 'centers'
  },

  loanProductIdSelectAll: {
    label: 'Loan Product',
    controlName: 'loanProductId',
    type: 'select',
    endpoint: 'loanproducts'
  },

  loanProductIdSelectOne: {
    label: 'Loan Product',
    controlName: 'loanProductId',
    type: 'select',
    endpoint: 'loanproducts'
  },

  savingsProductIdSelectOne: {
    label: 'Savings Product',
    controlName: 'savingsProductId',
    type: 'select',
    endpoint: 'savingsproducts'
  },

  savingsProductIdSelectAll: {
    label: 'Savings Product',
    controlName: 'savingsProductId',
    type: 'select',
    endpoint: 'savingsproducts'
  },

  currencyIdSelectAll: {
    label: 'Currency',
    controlName: 'currencyId',
    type: 'select',
    endpoint: 'currencies'
  },

    currencyCodeSelectOne: {
    label: 'Currency',
    controlName: 'currencyCode',
    type: 'select',
    endpoint: 'currencies',
  },

  loanPurposeIdSelectAll: {
    label: 'Loan Purpose',
    controlName: 'loanPurposeId',
    type: 'select',
    endpoint: 'runreports/loanPurposeIdSelectAll?parameterType=true'
  },

  SelectLoanType: {
    label: 'Loan Type',
    controlName: 'loanType',
    type: 'select',
    endpoint: 'runreports/SelectLoanType?parameterType=true'
  },

  SelectLoanStatus: {
    label: 'Loan Status',
    controlName: 'loanStatus',
    type: 'select',
    endpoint: 'runreports/statusId?parameterType=true'
  },

  fundIdSelectAll: {
    label: 'Fund',
    controlName: 'fundId',
    type: 'select',
    endpoint: 'funds'
  },

  SelectGLAccountNO: {
    label: 'GL Account',
    controlName: 'glAccountNo',
    type: 'select',
    endpoint: 'glaccounts'
  },

  parTypeSelect: {
    label: 'PAR Type',
    controlName: 'parType',
    type: 'select',
    endpoint: 'runreports/parTypeSelect?parameterType=true'
  },

  obligDateTypeSelect: {
    label: 'Obligation Date Type',
    controlName: 'obligDateType',
    type: 'select',
    endpoint: 'runreports/obligDateTypeSelect?parameterType=true'
  },

  startDateSelect: {
    label: 'Start Date',
    controlName: 'startDate',
    type: 'date',
    apiParameterName: 'fromDate',
  },

  endDateSelect: {
    label: 'End Date',
    controlName: 'endDate',
    apiParameterName: 'date',
    type: 'date'
  },

  fromDate: {
    label: 'From Date',
    controlName: 'fromDate',
    apiParameterName: 'fromDate ',
    type: 'date'
  },

  toDate: {
    label: 'To Date',
    controlName: 'toDate',
    apiParameterName: 'toDate',
    type: 'date'
  },

  asOnDate: {
    label: 'As On Date',
    controlName: 'asOn',
    apiParameterName: 'asOn',
    type: 'date'
  },

  transactionDate: {
    label: 'Transaction Date',
    controlName: 'transactionDate',
    apiParameterName: 'transactionDate',
    type: 'date'
  },

  submittedOnDate: {
    label: 'Submitted On',
    controlName: 'submittedOnDate',
    apiParameterName: 'submittedOnDate',
    type: 'date'
  },

  disbursedOnDate: {
    label: 'Disbursed On',
    controlName: 'disbursedOnDate',
    apiParameterName: 'disbursedOnDate',
    type: 'date'
  },

  loanId: {
    label: 'Loan',
    controlName: 'loanId',
    type: 'text'
  },

  savingsId: {
    label: 'Savings Account',
    controlName: 'savingsId',
    type: 'number'
  },

  accountId: {
    label: 'Account',
    controlName: 'accountId',
    type: 'number'
  },

  username: {
    label: 'Username',
    controlName: 'username',
    type: 'text'
  },

  externalId: {
    label: 'External ID',
    controlName: 'externalId',
    type: 'text'
  },


  fromXSelect: {
    label: 'From X',
    controlName: 'fromXSelect',
    type: 'date',
    apiParameterName: 'fromXSelect'
  },

  overdueXSelect: {
    label: 'Overdue X',
    controlName: 'overdueXSelect',
    type: 'number',
    apiParameterName: 'overdueXSelect'
  },

  overdueYSelect: {
    label: 'Overdue Y',
    controlName: 'overdueYSelect',
    type: 'number',
    apiParameterName: 'overdueYSelect'
  },

  toYSelect: {
    label: 'To Y',
    controlName: 'toYSelect',
    type: 'date',
    apiParameterName: 'toDate'
  },

  selectAccount: {
    label: 'Account Number',
    controlName: 'accountNo',
    type: 'text',
  },

  selectCenterId: {
    label: 'Center',
    controlName: 'centerId',
    type: 'select',
    endpoint: 'centers',
  },

  cycleXSelect: {
    label: 'Cycle X',
    controlName: 'cycleXSelect',
    type: 'number',
  },

  cycleYSelect: {
    label: 'Cycle Y',
    controlName: 'cycleYSelect',
    type: 'number',
  },

  DefaultLoan: {
    label: 'Default Loan',
    controlName: 'defaultLoan',
    type: 'text',
  },

  DefaultClient: {
    label: 'Default Client',
    controlName: 'defaultClient',
    type: 'text',
  },

  DefaultGroup: {
    label: 'Default Group',
    controlName: 'defaultGroup',
    type: 'text',
  },

  DefaultSavings: {
    label: 'Default Savings',
    controlName: 'defaultSavings',
    type: 'text',
  },

  DefaultSavingsTransactionId: {
    label: 'Default Savings Transaction ID',
    controlName: 'defaultSavingsTransactionId',
    type: 'text',
  },

  selectclient: {
    label: 'Client',
    controlName: 'clientId',
    type: 'select',
    endpoint: 'staff',
  },

  transactionId: {
    label: 'Transaction ID',
    controlName: 'transactionId',
    type: 'number',
  },

  SavingsAccountSubStatus: {
    label: 'Savings Account Sub Status',
    controlName: 'savingsAccountSubStatus',
    type: 'select',
  },

  tellerIdSelectOne: {
    label: 'Teller',
    controlName: 'tellerId',
    type: 'select',
  },

  cashierIdSelectOne: {
    label: 'Cashier',
    controlName: 'cashierId',
    type: 'select',
  },

  cashierIDBranch: {
    label: 'Cashier Branch',
    controlName: 'cashierBranch',
    type: 'select',
    endpoint: 'offices',
  },

  'User Id Select All': {
    label: 'User',
    controlName: 'userId',
    type: 'select',
  },

  'Teller ID': {
    label: 'Teller ID',
    controlName: 'tellerId',
    type: 'text',
  },

  // Group parameters

  'Select Group': {
    label: 'Group',
    controlName: 'groupId',
    type: 'select',
    endpoint: 'groups',
  },

  'Select Grp/Client Code': {
    label: 'Group / Client Code',
    controlName: 'groupClientCode',
    type: 'text',
  },

  // GL and accounting parameters

  glAccountIdSelectAll: {
    label: 'GL Account',
    controlName: 'glAccountId',
    type: 'select',
    endpoint: 'glaccounts',
  },

  'From GL Account Id': {
    label: 'From GL Account ID',
    controlName: 'fromGLAccountId',
    type: 'text',
  },

  'To GL Account Id': {
    label: 'To GL Account ID',
    controlName: 'toGLAccountId',
    type: 'text',
  },

  nonZeroGLBalances: {
    label: 'Non-zero GL Balances',
    controlName: 'nonZeroGLBalances',
    type: 'select',
  },

  // Other selection parameters

  manualOrSystemSelectAll: {
    label: 'Manual or System',
    controlName: 'manualOrSystem',
    type: 'select',
  },

  entityTypeSelectAll: {
    label: 'Entity Type',
    controlName: 'entityType',
    type: 'select',
  },

  'Select Charge': {
    label: 'Charge',
    controlName: 'chargeId',
    type: 'select',
  },

  'User Role': {
    label: 'User Role',
    controlName: 'userRole',
    type: 'select',
  },

  genderSelectAll: {
    label: 'Gender',
    controlName: 'gender',
    type: 'select',
  },

  day: {
    label: 'Day',
    controlName: 'day',
    type: 'number',
  },

  statusId: {
    label: 'Status',
    controlName: 'statusId',
    type: 'select',
    endpoint: 'runreports/statusId?parameterType=true'
  },

  SavingsAccountStatus: {
    label: 'Savings Account Status',
    controlName: 'savingsAccountStatus',
    type: 'select',
  },

  transactionType: {
    label: 'Transaction Type',
    controlName: 'transactionType',
    type: 'select',
  },

  includeWriteOffs: {
    label: 'Include Write-offs',
    controlName: 'includeWriteOffs',
    type: 'select',
  },

  'Savings Transaction Type': {
    label: 'Savings Transaction Type',
    controlName: 'savingsTransactionType',
    type: 'select',
  },

  // Numeric and text parameters

  'Enter Transaction No': {
    label: 'Transaction Number',
    controlName: 'transactionNo',
    type: 'text',
  },

  'Transaction ID': {
    label: 'Transaction ID',
    controlName: 'transactionId',
    type: 'number',
  },

  'No of Accounts': {
    label: 'Number of Accounts',
    controlName: 'noOfAccounts',
    type: 'number',
  },

  'No of Days': {
    label: 'Number of Days',
    controlName: 'noOfDays',
    type: 'number',
  },

  'From Amount': {
    label: 'From Amount',
    controlName: 'fromAmount',
    type: 'number',
  },

  'To Amount': {
    label: 'To Amount',
    controlName: 'toAmount',
    type: 'number',
  },

  'Mifos No.': {
    label: 'Mifos Number',
    controlName: 'mifosNo',
    type: 'text',
  },

  'First No of Installments': {
    label: 'First Number of Installments',
    controlName: 'firstNoOfInstallments',
    type: 'number',
  },

  'Client Number': {
    label: 'Client Number',
    controlName: 'clientNumber',
    type: 'text',
  }

};
