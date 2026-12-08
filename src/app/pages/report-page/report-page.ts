import { CommonModule } from '@angular/common';
import { HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute } from '@angular/router';

import { EMPTY, Observable, Subscription, forkJoin, of } from 'rxjs';
import { catchError, finalize, map, switchMap, tap } from 'rxjs/operators';

import { ButtonComponent } from '../../components/button/button';
import { EmailReport } from '../../components/email-report/email-report';
import { REPORT_PARAMETER_MAP } from '../../config/report-parameters';
import { ReportInterface } from '../../interface/report-interface';
import { MaterialModule } from '../../material/material-module';
import { ReportService } from '../../services/reports';

type ReportForm = FormGroup<Record<string, FormControl<any>>>;
type ReportStatus = '' | 'Report Generated' | 'Failed';

interface ReportParameter {
  id: number;
  parameterId: number;
  parameterName: string;
}

interface ReportColumn {
  columnName: string;
}

interface ReportRow {
  row: unknown[];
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
  imports: [CommonModule, ReactiveFormsModule, MaterialModule, ButtonComponent],
  templateUrl: './report-page.html',
})
export class ReportPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly reportService = inject(ReportService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);

  readonly parameterMap = REPORT_PARAMETER_MAP;

  report: ReportInterface | null = null;
  reportId = 0;
  name = '';
  parameters: ReportParameter[] = [];

  pageSize = 10;
  pageIndex = 0;

  form: ReportForm = new FormGroup({});
  dropdownData: Record<string, any[]> = {};

  // Results
  reportResult: unknown = null;
  tableReport: TableReportResult | null = null;
  reportHtml: string | null = null;

  // Status
  loading = false;
  running = false;
  selectedStatus: ReportStatus = '';
  statusMessage = '';
  errorMessage = '';

  private runSub?: Subscription;

  /** True while there is nothing to show in the output panel. */
  get hideModal(): boolean {
    return !this.tableReport && !this.reportHtml && this.reportResult === null;
  }

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        map(params => Number(params.get('id'))),
        switchMap(id => {
          this.runSub?.unsubscribe();
          this.running = false;
          this.resetReportOutput();

          if (!this.isValidId(id)) {
            this.loading = false;
            this.report = null;
            return EMPTY;
          }

          this.reportId = id;
          this.loading = true;
          this.errorMessage = '';
          this.statusMessage = '';
          this.selectedStatus = '';
          this.report = null;

          return this.reportService.getReportById(id).pipe(
            tap(report => this.applyReport(report)),
            switchMap(() =>
              this.loadDropdowns().pipe(
                finalize(() => {
                  this.loading = false;
                  console.log('Loaded report:', this.report?.reportParameters);
                  console.log('Dropdown data:', this.dropdownData);
                  console.log('reportname:', this.name);
                })
              )
            ),
            catchError((error: HttpErrorResponse) => {
              this.report = null;
              this.loading = false;
              this.showError(
                this.getErrorMessage(error, 'Unable to load report.')
              );
              return EMPTY;
            })
          );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe();
  }

  private isValidId(id: number): boolean {
    const valid = Number.isInteger(id) && id > 0;

    if (!valid) {
      this.report = null;
      this.loading = false;
      this.showError('Invalid report ID.');
    }

    return valid;
  }

  private applyReport(report: ReportInterface): void {
    // Cancel any run that belongs to the previously shown report.
    this.runSub?.unsubscribe();
    this.running = false;

    this.report = report;
    this.name = report.reportName ?? '';
    this.parameters = report.reportParameters ?? [];

    this.resetReportOutput();
    this.statusMessage = '';
    this.selectedStatus = '';
    this.errorMessage = '';

    this.dropdownData = {};
    this.buildForm();

    // Loading remains active until the dropdown requests complete.
  }

  // ==========================================
  // FORM
  // ==========================================

  getParameterId(parameterName: string): string {
    return `parameter-${parameterName.replace(/[^a-zA-Z0-9_-]/g, '-')}`;
  }

  private buildForm(): void {
    const controls: Record<string, FormControl<any>> = {};

    for (const { parameterName } of this.parameters) {
      const config = this.parameterMap[parameterName];

      if (!config) {
        console.warn(`No configuration found for parameter: ${parameterName}`);
        continue;
      }

      if (controls[parameterName]) {
        continue;
      }

      controls[parameterName] = new FormControl<any>(
        config.type === 'select' ? '' : null,
        config.required === true ? [Validators.required] : []
      );
    }

    this.form = new FormGroup(controls);
  }

  // ==========================================
  // DROPDOWNS
  // ==========================================

  private loadDropdowns(): Observable<void> {
    const endpoints = [
      ...new Set(
        this.parameters
          .map(p => this.parameterMap[p.parameterName]?.endpoint)
          .filter((e): e is string => typeof e === 'string' && e.length > 0)
      ),
    ];

    if (endpoints.length === 0) {
      return of(undefined);
    }

    const requests = endpoints.map(endpoint =>
      this.reportService.getLookup(endpoint).pipe(
        map((response): LookupResult => ({
          endpoint,
          items: this.normalizeLookupResponse(response),
        })),
        catchError(error => {
          console.error(`Failed to load lookup "${endpoint}":`, error);
          return of<LookupResult>({ endpoint, items: [] });
        })
      )
    );

    return forkJoin(requests).pipe(
      tap(results => {
        const byEndpoint = new Map<string, any[]>(
          results.map(r => [r.endpoint, r.items] as [string, any[]])
        );
        const next: Record<string, any[]> = {};

        for (const { parameterName } of this.parameters) {
          const endpoint = this.parameterMap[parameterName]?.endpoint;
          if (endpoint && byEndpoint.has(endpoint)) {
            next[parameterName] = byEndpoint.get(endpoint)!;
          }
        }

        this.dropdownData = next;
      }),
      map(() => undefined)
    );
  }

  private normalizeLookupResponse(response: unknown): any[] {
    if (Array.isArray(response)) {
      return response;
    }

    if (!response || typeof response !== 'object') {
      return [];
    }

    const body = response as Record<string, any>;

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
      if (Array.isArray(body[key])) {
        return body[key];
      }
    }

    // Report-style lookup responses: { columnHeaders, data: [{ row: [...] }] }
    if (this.isTableResult(body)) {
      return body.data.map(record => {
        const values: unknown = Array.isArray(record?.row) ? record.row : record;

        if (!Array.isArray(values)) {
          return record;
        }

        const item: Record<string, unknown> = {};
        body.columnHeaders.forEach((column, index) => {
          item[column.columnName] = values[index];
        });
        return item;
      });
    }

        // Gateway envelope: { success, message, data: [...] }
    if ('data' in body && body['data'] !== null && typeof body['data'] === 'object') {
      return this.normalizeLookupResponse(body['data']);
    }

    return [];
  }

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

    return label === null || label === undefined ? '' : String(label);
  }

  getOptionValue(item: any, config?: any): string | number {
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
  // RUN REPORT
  // ==========================================

  private buildReportParameters(): Record<string, unknown> {
    const values: Record<string, unknown> = {};

    for (const { parameterName } of this.parameters) {
      if (!this.parameterMap[parameterName]) {
        continue;
      }

      const value = this.form.get(parameterName)?.value;

      if (value === null || value === undefined || value === '') {
        continue;
      }

      // ReportService maps these keys to the API parameter names.
      values[parameterName] = value;
    }

    return values;
  }

  private getReportOutputType(): 'pentaho' | 'table' | undefined {
    const reportType = String(
      (this.report as (ReportInterface & { reportType?: string }) | null)
        ?.reportType ?? ''
    ).trim().toLowerCase();

    if (reportType === 'pentaho') {
      return 'pentaho';
    }

    if (reportType === 'table' || reportType === 'chart') {
      return 'table';
    }

    return undefined;
  }

  runReport(): void {
    if (this.loading || this.running || !this.report) {
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.showError('Please complete all required parameters.');
      return;
    }

    this.running = true;
    this.errorMessage = '';
    this.statusMessage = '';
    this.selectedStatus = '';
    this.resetReportOutput();

    this.runSub = this.reportService
      .runReport(
        this.report.reportName,
        this.buildReportParameters(),
        this.getReportOutputType()
      )
      .pipe(
        finalize(() => (this.running = false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: response => this.handleReportResponse(response),

        error: (error: HttpErrorResponse) => {
          console.error('Report generation failed:', error.status);

          this.resetReportOutput();
          this.selectedStatus = 'Failed';
          this.errorMessage = this.getErrorMessage(error, 'Failed to generate report.');
          this.showError(this.errorMessage);
        },
      });
  }

  private handleReportResponse(response: HttpResponse<string>): void {
    const body = response.body ?? '';
    const trimmed = body.trim();
    const contentType = (
      response.headers.get('content-type') ?? ''
    ).toLowerCase();

    this.pageIndex = 0;

    if (!trimmed) {
      this.selectedStatus = 'Report Generated';
      this.statusMessage = 'The report returned an empty response.';
      return;
    }

    const looksLikeJson =
      contentType.includes('application/json') ||
      trimmed.startsWith('{') ||
      trimmed.startsWith('[');

    if (looksLikeJson) {
      try {
        const parsed: unknown = JSON.parse(trimmed);
        const payload = this.unwrapReportPayload(parsed);

        this.reportResult = payload;

        if (this.isTableResult(payload)) {
          this.tableReport = payload;
          this.selectedStatus = 'Report Generated';
          this.statusMessage = payload.data.length
            ? 'Report generated successfully.'
            : 'The report ran successfully but returned no records.';
          return;
        }

        this.selectedStatus = 'Report Generated';
        this.statusMessage =
          'The server returned JSON, but it is not in the standard table format.';
        return;
      } catch (error) {
        const message = error instanceof Error
          ? error.message
          : 'The server returned an invalid JSON response.';

        this.selectedStatus = 'Failed';
        this.errorMessage = message;
        this.statusMessage = '';
        this.showError(message);
        return;
      }
    }

    const looksLikeHtml =
      contentType.includes('text/html') ||
      /<!doctype\s+html|<html[\s>]|<body[\s>]|<table[\s>]/i.test(trimmed);

    if (looksLikeHtml) {
      const isHtmlError =
        /<title[^>]*>\s*(error|access denied|forbidden|unauthorized)/i.test(trimmed) ||
        /<h[1-3][^>]*>\s*(error|access denied|forbidden|unauthorized)/i.test(trimmed);

      if (isHtmlError) {
        this.selectedStatus = 'Failed';
        this.errorMessage =
          'The server returned an HTML error page instead of the report.';
        this.statusMessage = '';
        this.showError(this.errorMessage);
        return;
      }

      this.reportHtml = body;
      this.selectedStatus = 'Report Generated';
      this.statusMessage = 'Pentaho report generated successfully.';
      return;
    }

    this.reportResult = trimmed;
    this.selectedStatus = 'Failed';
    this.statusMessage = '';
    this.errorMessage =
      `Unsupported report response format: ${contentType || 'unknown'}.`;

    console.warn('Unsupported report response:', {
      status: response.status,
      contentType,
      preview: trimmed.substring(0, 500),
    });
  }

  private unwrapReportPayload(value: unknown): unknown {
    let current = value;

    for (let depth = 0; depth < 5; depth++) {
      if (this.isTableResult(current)) {
        return current;
      }

      if (!current || typeof current !== 'object' || Array.isArray(current)) {
        return current;
      }

      const envelope = current as Record<string, unknown>;

      if (envelope['success'] === false) {
        throw new Error(
          typeof envelope['message'] === 'string'
            ? envelope['message']
            : 'The report request was unsuccessful.'
        );
      }

      if (!Object.prototype.hasOwnProperty.call(envelope, 'data')) {
        return current;
      }

      current = envelope['data'];
    }

    return current;
  }

  isTableResult(result: unknown): result is TableReportResult {
    if (!result || typeof result !== 'object') {
      return false;
    }

    const candidate = result as Partial<TableReportResult>;

    return (
      Array.isArray(candidate.columnHeaders) &&
      Array.isArray(candidate.data) &&
      candidate.columnHeaders.every(
        column =>
          !!column &&
          typeof column === 'object' &&
          typeof column.columnName === 'string'
      ) &&
      candidate.data.every(
        record =>
          !!record &&
          typeof record === 'object' &&
          Array.isArray(record.row)
      )
    );
  }

  // ==========================================
  // PAGINATION
  // ==========================================

  get pagedRows(): ReportRow[] {
    if (!this.tableReport) {
      return [];
    }

    const start = this.pageIndex * this.pageSize;
    return this.tableReport.data.slice(start, start + this.pageSize);
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
  }

  // ==========================================
  // RESET
  // ==========================================

  resetForm(): void {
    if (this.running) {
      return;
    }

    const resetValues: Record<string, unknown> = {};

    for (const { parameterName } of this.parameters) {
      resetValues[parameterName] =
        this.parameterMap[parameterName]?.type === 'select' ? '' : null;
    }

    this.form.reset(resetValues);
    this.resetReportOutput();
    this.statusMessage = '';
    this.selectedStatus = '';
    this.errorMessage = '';
  }

  private resetReportOutput(): void {
    this.reportResult = null;
    this.tableReport = null;
    this.reportHtml = null;
    this.pageIndex = 0;
  }

  // ==========================================
  // DOWNLOADS
  // ==========================================

  downloadCSV(): void {
    const result = this.tableReport;

    if (!result || result.columnHeaders.length === 0) {
      this.showInfo('No tabular report data is available to download.');
      return;
    }

    const headers = result.columnHeaders.map(c => this.escapeCSV(c.columnName));
    const rows = result.data.map(record =>
      (Array.isArray(record.row) ? record.row : []).map(v => this.escapeCSV(v))
    );

    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');

    this.downloadBlob(
      '\uFEFF' + csv,
      `${this.getSafeFileName(this.name)}.csv`,
      'text/csv;charset=utf-8;'
    );
  }

  downloadHtmlReport(html: string): void {
    if (!html) {
      this.showInfo('No HTML report is available to download.');
      return;
    }

    this.downloadBlob(
      html,
      `${this.getSafeFileName(this.name)}.html`,
      'text/html;charset=utf-8'
    );
  }

  private downloadBlob(content: string, filename: string, contentType: string): void {
    const blob = new Blob([content], { type: contentType });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    link.remove();

    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  private escapeCSV(value: unknown): string {
    const text = String(value ?? '');

    // Prevent spreadsheet formula injection (=, +, -, @, tab, CR).
    const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;

    return `"${safe.replace(/"/g, '""')}"`;
  }

  private getSafeFileName(value: string): string {
    const filename = value
      .trim()
      .replace(/[<>:"/\\|?*\u0000-\u001F]/g, '_')
      .replace(/[. ]+$/g, '');

    return filename || 'report';
  }

  // ==========================================
  // EMAIL
  // ==========================================

  openEmailDialog(): void {
    this.dialog.open(EmailReport, {
      width: '400px',
      maxWidth: '95vw',
      data: {
        reportName: this.name,
        reportResult: this.reportResult,
        reportHtml: this.reportHtml,
        tableReport: this.tableReport,
      },
    });
  }

  // ==========================================
  // MESSAGES
  // ==========================================

  private getErrorMessage(error: any, fallback: string): string {
    const body = error?.error;

    if (typeof body === 'string' && body.trim()) {
      return body;
    }

    const message =
      body?.defaultUserMessage ??
      body?.developerMessage ??
      body?.errors?.[0]?.defaultUserMessage ??
      body?.message ??
      error?.message;

    return typeof message === 'string' && message.trim() ? message : fallback;
  }

  private showError(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 6000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: ['error-snackbar'],
    });
  }

  private showInfo(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 4000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
    });
  }
}