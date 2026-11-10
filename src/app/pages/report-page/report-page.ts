
import { CommonModule } from '@angular/common';
import {
  Component,
  DestroyRef,
  OnInit,
  ViewChild,
  inject,
} from '@angular/core';

import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

import { ActivatedRoute } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSnackBar } from '@angular/material/snack-bar';

import { forkJoin, of } from 'rxjs';
import {
  catchError,
  finalize,
  map,
} from 'rxjs/operators';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { MaterialModule } from '../../material/material-module';
import { ButtonComponent } from '../../components/button/button';
import { EmailReport } from '../../components/email-report/email-report';

import { ReportService } from '../../services/reports';
import { REPORT_PARAMETER_MAP } from '../../config/report-parameters';
import { ReportInterface } from '../../interface/report-interface';

type ReportForm = FormGroup<Record<string, FormControl<any>>>;

interface ReportColumn {
  columnName: string;
}

interface ReportRow {
  row: any[];
}

interface TableReportResult {
  columnHeaders: ReportColumn[];
  data: ReportRow[];
}

interface LookupResult {
  endpoint: string;
  items: any[];
}

@Component({
  selector: 'app-report-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MaterialModule,
    ButtonComponent,
    EmailReport,
  ],
  templateUrl: './report-page.html',
})
export class ReportPage implements OnInit {

  // ==========================================
  // DEPENDENCIES
  // ==========================================

  private readonly route = inject(ActivatedRoute);
  private readonly reportService = inject(ReportService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);

  @ViewChild(MatPaginator)
  paginator?: MatPaginator;

  // ==========================================
  // CONFIGURATION
  // ==========================================

  readonly parameterMap = REPORT_PARAMETER_MAP;

  // ==========================================
  // REPORT INFORMATION
  // ==========================================

  report!: ReportInterface;

  reportId = 0;
  name = '';

  parameters: any[] = [];

  // ==========================================
  // FORM AND DROPDOWN DATA
  // ==========================================

  dropdownData: Record<string, any[]> = {};

  form: ReportForm = new FormGroup({});

  // ==========================================
  // REPORT RESULTS
  // ==========================================

  reportResult: any = null;

  tableReport: TableReportResult | null = null;

  reportHtml: string | null = null;

  // ==========================================
  // LOADING AND STATUS
  // ==========================================

  loading = false;
  running = false;

  selectedStatus = '';
  statusMessage = '';
  errorMessage = '';

  hideModal = true;

  // ==========================================
  // PAGINATION
  // ==========================================

  pageSize = 10;
  pageIndex = 0;

  // ==========================================
  // INITIALIZATION
  // ==========================================

  ngOnInit(): void {

    this.route.paramMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(params => {

        const id = Number(params.get('id'));

        if (!Number.isInteger(id) || id <= 0) {
          this.showError('Invalid report ID.');
          return;
        }

        this.reportId = id;

        this.loadReport();
      });
  }

  // ==========================================
  // PARAMETER CONTROL NAME
  // ==========================================

  getParameterControlName(parameterName: string): string {
    return parameterName;
  }

  // ==========================================
  // PARAMETER HTML ID
  // ==========================================

  getParameterId(parameterName: string): string {

    return `parameter-${parameterName.replace(
      /[^a-zA-Z0-9_-]/g,
      '-'
    )}`;
  }

  // ==========================================
  // LOAD REPORT
  // ==========================================

  loadReport(): void {

    this.loading = true;
    this.errorMessage = '';

    this.reportService
      .getReportById(this.reportId)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          this.loading = false;
        })
      )
      .subscribe({

        next: report => {

          this.report = report;
          this.name = report.reportName;

          this.parameters = report.reportParameters ?? [];

          this.resetReportOutput();

          this.dropdownData = {};

          this.buildForm();

          this.loadDropdowns();

          console.log('Loaded report:', report);
          console.log('Report parameters:', this.parameters);
          console.log('Generated form:', this.form.getRawValue());
        },

        error: error => {

          console.error('Unable to load report:', error);

          this.showError(
            this.getErrorMessage(
              error,
              'Unable to load report.'
            )
          );
        },
      });
  }

  // ==========================================
  // BUILD DYNAMIC FORM
  // ==========================================

  buildForm(): void {

    const controls: Record<string, FormControl<any>> = {};

    for (const parameter of this.parameters) {

      const parameterName = parameter.parameterName;

      const config = this.parameterMap[parameterName];

      if (!config) {

        console.warn(
          `No configuration found for parameter: ${parameterName}`
        );

        continue;
      }

      // Keep the original Fineract parameter name
      // as the Angular form control name.

      const controlName =
        this.getParameterControlName(parameterName);

      if (controls[controlName]) {
        continue;
      }

      controls[controlName] = new FormControl(
        null,
        config.required === true
          ? [Validators.required]
          : []
      );
    }

    this.form = new FormGroup(controls);

    console.log(
      'Generated form controls:',
      this.form.getRawValue()
    );
  }

  // ==========================================
  // LOAD DROPDOWN DATA
  // ==========================================

  loadDropdowns(): void {

    const endpoints = [
      ...new Set(
        this.parameters
          .map(parameter =>
            this.parameterMap[parameter.parameterName]?.endpoint
          )
          .filter(
            (endpoint): endpoint is string =>
              typeof endpoint === 'string' &&
              endpoint.length > 0
          )
      ),
    ];

    if (endpoints.length === 0) {

      this.dropdownData = {};

      return;
    }

    const requests = endpoints.map(endpoint => {

      return this.reportService
        .getLookup(endpoint)
        .pipe(

          map(
            (response): LookupResult => ({
              endpoint,
              items: this.normalizeLookupResponse(response),
            })
          ),

          catchError(error => {

            console.error(
              `Failed to load lookup "${endpoint}":`,
              error
            );

            return of({
              endpoint,
              items: [],
            } as LookupResult);
          })

        );
    });

    forkJoin(requests)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(results => {

        for (const result of results) {

          for (const parameter of this.parameters) {

            const parameterName = parameter.parameterName;

            const config = this.parameterMap[parameterName];

            if (config?.endpoint === result.endpoint) {

              this.dropdownData[parameterName] =
                result.items;
            }
          }
        }

        console.log('Loaded dropdown data:', this.dropdownData);
      });
  }

  // ==========================================
  // NORMALIZE DROPDOWN RESPONSES
  // ==========================================

  private normalizeLookupResponse(response: any): any[] {

    if (Array.isArray(response)) {
      return response;
    }

    if (!response || typeof response !== 'object') {
      return [];
    }

    const collectionKeys = [
      'pageItems',
      'selectedCurrencyOptions',
      'selectedOfficeOptions',
      'selectedLoanOfficerOptions',
      'selectedLoanProducts',
      'selectedSavingsProducts',
      'selectedGLAccounts',
      'selectedClientOptions',
      'selectedStaffOptions',
      'selectedOptions',
    ];

    for (const key of collectionKeys) {

      if (Array.isArray(response[key])) {
        return response[key];
      }
    }

    // Handle report-style lookup responses.

    if (
      Array.isArray(response.columnHeaders) &&
      Array.isArray(response.data)
    ) {

      return response.data.map((record: any) => {

        const values = Array.isArray(record?.row)
          ? record.row
          : record;

        if (!Array.isArray(values)) {
          return record;
        }

        const item: Record<string, any> = {};

        response.columnHeaders.forEach(
          (column: ReportColumn, index: number) => {

            item[column.columnName] = values[index];
          }
        );

        return item;
      });
    }

    return [];
  }

  // ==========================================
  // BUILD REPORT PARAMETERS
  // ==========================================

  private buildReportParameters(): Record<string, any> {

    const values: Record<string, any> = {};

    for (const parameter of this.parameters) {

      const parameterName = parameter.parameterName;

      const config = this.parameterMap[parameterName];

      if (!config) {
        continue;
      }

      const controlName =
        this.getParameterControlName(parameterName);

      const control = this.form.get(controlName);

      if (!control) {

        console.warn(
          `Missing form control: ${controlName}`
        );

        continue;
      }

      const value = control.value;

      if (
        value === null ||
        value === undefined ||
        value === ''
      ) {
        continue;
      }

      // Preserve the original parameter key.
      // ReportService handles API parameter mapping.

      values[parameterName] = value;
    }

    console.log(
      'Form values:',
      this.form.getRawValue()
    );

    console.log(
      'Parameters before API mapping:',
      values
    );

    return values;
  }

  // ==========================================
  // RUN REPORT
  // ==========================================

  runReport(): void {

    if (
      this.loading ||
      this.running ||
      !this.report
    ) {
      return;
    }

    if (this.form.invalid) {

      this.form.markAllAsTouched();

      this.showError(
        'Please complete all required parameters.'
      );

      return;
    }

    const parameters = this.buildReportParameters();

    this.running = true;

    this.errorMessage = '';
    this.statusMessage = '';
    this.selectedStatus = '';

    this.resetReportOutput();

    console.log(
      'Executing report:',
      this.report.reportName
    );

    console.log(
      'Parameters sent to service:',
      parameters
    );

    this.reportService
      .runReport(this.report.reportName, parameters)
      .pipe(

        takeUntilDestroyed(this.destroyRef),

        finalize(() => {
          this.running = false;
        })

      )
      .subscribe({

        next: response => {

          const rawBody = response.body ?? '';

          const body =
            typeof rawBody === 'string'
              ? rawBody
              : JSON.stringify(rawBody);

          const contentType =
            response.headers.get('content-type') ?? '';

          const trimmed = body.trim();

          console.log('HTTP status:', response.status);
          console.log('Content-Type:', contentType);

          console.log(
            'Response preview:',
            trimmed.slice(0, 1000)
          );

          if (!trimmed) {

            this.statusMessage =
              'The report returned an empty response.';

            this.selectedStatus = 'Report Generated';
            this.hideModal = false;

            return;
          }

          // ======================================
          // JSON RESPONSE
          // ======================================

          const looksLikeJson =
            contentType.includes('application/json') ||
            trimmed.startsWith('{') ||
            trimmed.startsWith('[');

          if (looksLikeJson) {

            try {

              const parsed = JSON.parse(trimmed);

              this.reportResult = parsed;

              if (this.isTableResult(parsed)) {

                this.tableReport = parsed;

                this.statusMessage =
                  parsed.data.length > 0
                    ? 'Report generated successfully.'
                    : 'The report ran successfully but returned no records.';

                this.selectedStatus = 'Report Generated';
                this.hideModal = false;

                return;
              }

              this.statusMessage =
                'The report returned JSON, but it is not in the standard table format.';

              this.selectedStatus = 'Report Generated';
              this.hideModal = false;

              return;

            } catch (error) {

              console.warn(
                'Could not parse JSON response:',
                error
              );
            }
          }

          // ======================================
          // PENTAHO HTML RESPONSE
          // ======================================

          const looksLikeHtml =
            contentType.includes('text/html') ||
            /<!doctype\s+html|<html[\s>]|<body[\s>]|<table[\s>]/i.test(
              trimmed
            );

          if (looksLikeHtml) {

            this.reportHtml = body;

            this.statusMessage =
              'Pentaho report generated successfully.';

            this.selectedStatus = 'Report Generated';
            this.hideModal = false;

            return;
          }

          // ======================================
          // OTHER RESPONSE TYPES
          // ======================================

          this.reportResult = trimmed;

          this.statusMessage =
            `The server returned an unsupported response format: ${
              contentType || 'unknown'
            }.`;

          this.selectedStatus = 'Report Generated';
          this.hideModal = false;

          console.warn('Unsupported report response:', {
            contentType,
            preview: trimmed.slice(0, 1000),
          });
        },

        error: error => {

          console.error('Report generation failed:', {
            status: error.status,
            contentType:
              error.headers?.get?.('content-type'),
            body: error.error,
          });

          this.resetReportOutput();

          this.selectedStatus = 'Failed';

          this.errorMessage = this.getErrorMessage(
            error,
            'Failed to generate report.'
          );

          this.showError(this.errorMessage);
        },
      });
  }

  // ==========================================
  // CHECK TABLE RESPONSE
  // ==========================================

  isTableResult(
    result: any
  ): result is TableReportResult {

    return (
      !!result &&
      Array.isArray(result.columnHeaders) &&
      Array.isArray(result.data)
    );
  }

  // ==========================================
  // PAGINATED ROWS
  // ==========================================

  get pagedRows(): ReportRow[] {

    if (!this.tableReport) {
      return [];
    }

    const start = this.pageIndex * this.pageSize;

    return this.tableReport.data.slice(
      start,
      start + this.pageSize
    );
  }

  // ==========================================
  // PAGE CHANGE
  // ==========================================

  onPageChange(event: PageEvent): void {

    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
  }

  // ==========================================
  // DROPDOWN LABEL
  // ==========================================

  getOptionLabel(item: any): string {

    const label =
      item?.name ??
      item?.displayName ??
      item?.display_name ??
      item?.code_value ??
      item?.code ??
      item?.currency ??
      item?.label ??
      item?.value ??
      item?.id;

    return label === null || label === undefined
      ? ''
      : String(label);
  }

  // ==========================================
  // DROPDOWN VALUE
  // ==========================================

  getOptionValue(
    item: any,
    config?: any
  ): string | number {

    if (config?.valueField) {
      return item?.[config.valueField] ?? '';
    }

    return (
      item?.id ??
      item?.value ??
      item?.code ??
      item?.glCode ??
      item?.currencyCode ??
      ''
    );
  }

  // ==========================================
  // RESET FORM
  // ==========================================

  resetForm(): void {

    if (this.running) {
      return;
    }

    this.form.reset();

    this.resetReportOutput();

    this.statusMessage = '';
    this.selectedStatus = '';
    this.errorMessage = '';

    this.paginator?.firstPage();
  }

  // ==========================================
  // RESET REPORT OUTPUT
  // ==========================================

  private resetReportOutput(): void {

    this.reportResult = null;
    this.tableReport = null;
    this.reportHtml = null;

    this.hideModal = true;

    this.pageIndex = 0;
  }

  // ==========================================
  // DOWNLOAD CSV
  // ==========================================

  downloadCSV(): void {

    if (
      !this.isTableResult(this.reportResult) ||
      this.reportResult.columnHeaders.length === 0
    ) {

      this.showInfo(
        'No tabular report data is available to download.'
      );

      return;
    }

    const headers = this.reportResult.columnHeaders.map(
      column => this.escapeCSV(column.columnName)
    );

    const rows = this.reportResult.data.map(record => {

      const row = Array.isArray(record.row)
        ? record.row
        : [];

      return row.map(value => this.escapeCSV(value));
    });

    const csv = [
      headers.join(','),
      ...rows.map(row => row.join(',')),
    ].join('\r\n');

    this.downloadBlob(
      '\uFEFF' + csv,
      `${this.getSafeFileName(this.name)}.csv`,
      'text/csv;charset=utf-8;'
    );
  }

  // ==========================================
  // DOWNLOAD EXCEL-COMPATIBLE FILE
  // ==========================================

  downloadXLS(): void {

    if (
      !this.isTableResult(this.reportResult) ||
      this.reportResult.columnHeaders.length === 0
    ) {

      this.showInfo(
        'No tabular report data is available to download.'
      );

      return;
    }

    const headers = this.reportResult.columnHeaders
      .map(column =>
        `<th>${this.escapeHtml(column.columnName)}</th>`
      )
      .join('');

    const rows = this.reportResult.data.map(record => {

      const values = Array.isArray(record.row)
        ? record.row
        : [];

      return `<tr>${values.map(value =>
        `<td>${this.escapeHtml(value)}</td>`
      ).join('')}</tr>`;

    }).join('');

    const html = `
      <html>
        <head>
          <meta charset="UTF-8">
        </head>
        <body>
          <table border="1">
            <thead>
              <tr>${headers}</tr>
            </thead>
            <tbody>
              ${rows}
            </tbody>
          </table>
        </body>
      </html>
    `;

    this.downloadBlob(
      '\uFEFF' + html,
      `${this.getSafeFileName(this.name)}.xls`,
      'application/vnd.ms-excel;charset=utf-8;'
    );
  }

  // ==========================================
  // DOWNLOAD HTML REPORT
  // ==========================================

  downloadHtmlReport(html: string): void {

    if (!html) {

      this.showInfo(
        'No HTML report is available to download.'
      );

      return;
    }

    this.downloadBlob(
      html,
      `${this.getSafeFileName(this.name)}.html`,
      'text/html;charset=utf-8'
    );
  }

  // ==========================================
  // DOWNLOAD FILE
  // ==========================================

  private downloadBlob(
    content: string,
    filename: string,
    contentType: string
  ): void {

    const blob = new Blob([content], {
      type: contentType,
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);

    link.click();

    link.remove();

    window.setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  // ==========================================
  // CSV ESCAPING
  // ==========================================

  private escapeCSV(value: any): string {

    return `"${String(value ?? '').replace(/"/g, '""')}"`;
  }

  // ==========================================
  // HTML ESCAPING
  // ==========================================

  private escapeHtml(value: any): string {

    return String(value ?? '').replace(
      /[&<>"']/g,
      character => {

        const entities: Record<string, string> = {
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#39;',
        };

        return entities[character];
      }
    );
  }

  // ==========================================
  // SAFE FILE NAME
  // ==========================================

  private getSafeFileName(value: string): string {

    const filename = value
      .trim()
      .replace(/[<>:"/\\|?*\u0000-\u001F]/g, '_')
      .replace(/[. ]+$/g, '');

    return filename || 'report';
  }

  // ==========================================
  // EMAIL REPORT
  // ==========================================

  openEmailDialog(): void {

    this.dialog.open(EmailReport, {

      width: '400px',
      maxWidth: '95vw',

      data: {
        reportName: this.name,
        reportResult: this.reportResult,
      },
    });
  }

  // ==========================================
  // ERROR MESSAGE
  // ==========================================

  private getErrorMessage(
    error: any,
    fallback: string
  ): string {

    const body = error?.error;

    if (
      typeof body === 'string' &&
      body.trim()
    ) {
      return body;
    }

    const message =
      body?.defaultUserMessage ??
      body?.developerMessage ??
      body?.errors?.[0]?.defaultUserMessage ??
      body?.message ??
      error?.message;

    return (
      typeof message === 'string' &&
      message.trim()
    )
      ? message
      : fallback;
  }

  // ==========================================
  // SNACKBAR: ERROR
  // ==========================================

  private showError(message: string): void {

    this.snackBar.open(message, 'Close', {

      duration: 6000,

      horizontalPosition: 'center',
      verticalPosition: 'top',

      panelClass: ['error-snackbar'],
    });
  }

  // ==========================================
  // SNACKBAR: INFORMATION
  // ==========================================

  private showInfo(message: string): void {

    this.snackBar.open(message, 'Close', {

      duration: 4000,

      horizontalPosition: 'center',
      verticalPosition: 'top',
    });
  }
}
