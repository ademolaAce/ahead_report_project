import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, ViewChild, inject } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';

import { MaterialModule } from '../../material/material-module';
import { ButtonComponent } from '../../components/button/button';
import { EmailReport } from '../../components/email-report/email-report';

import { ReportService } from '../../services/reports';
import { REPORT_PARAMETER_MAP } from '../../config/report-parameters';
import { ReportInterface } from '../../interface/report-interface';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatPaginator, PageEvent } from '@angular/material/paginator';


@Component({
  selector: 'app-report-page',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MaterialModule, ButtonComponent],
  templateUrl: './report-page.html'
})
export class ReportPage implements OnInit {

  private readonly route = inject(ActivatedRoute);
  private readonly reportService = inject(ReportService);
  private readonly dialog = inject(MatDialog);
  private readonly cdr = inject(ChangeDetectorRef);
  private snackBar = inject(MatSnackBar)

  readonly parameterMap = REPORT_PARAMETER_MAP;
  report!: ReportInterface;
  reportId!: number;
  name = '';
  parameters: any[] = [];
  dropdownData: Record<string, any[]> = {};
  reportResult: any = null;
  loading = false;
  opened = true;
  hideModal = true;
  selectedStatus = '';
  private loadedEndpoints = new Set<string>();

  form = new FormGroup({});

  @ViewChild(MatPaginator) paginator!: MatPaginator;

pageSize = 10;
pageIndex = 0;

  ngOnInit(): void {

    this.route.params.subscribe(params => {
      this.reportId = Number(params['id']);
      this.loadReport();
    });

  }


  loadReport(): void {

  this.loading = true;

  this.reportService.getReportById(this.reportId).subscribe({

    next: report => {

      this.report = report;
      this.name = report.reportName;
      this.parameters = report.reportParameters ?? [];

      this.buildForm();
      this.loadDropdowns();

      this.loading = false;
    },

    error: err => {
      console.error('Unable to load report', err);
      this.loading = false;
    }

  });

}
  /**
   * Dynamic form
   */
  buildForm(): void {
    const controls: Record<string, FormControl> = {};
    this.parameters.forEach(parameter => {
      const config = this.parameterMap[parameter.parameterName];
      if (!config) {
        console.warn(
          `No configuration found for ${parameter.parameterName} in config file`
        );

        return;
      }

      controls[config.controlName] = new FormControl(
        '',
        Validators.required
      );

    });

    this.form = new FormGroup(controls);
            console.log(this.form.value)

  }

  /**
   * Load dropdown data
   */
  loadDropdowns(): void {
    this.loadedEndpoints.clear();
    this.parameters.forEach(parameter => {
      const config = this.parameterMap[parameter.parameterName];
      if (!config?.endpoint) { return; }
      if (this.loadedEndpoints.has(config.endpoint)) { return; }
      this.loadedEndpoints.add(config.endpoint);
      this.loadLookup(config.endpoint, config.controlName);
    });
  }

  /**
   * Generic lookup loader
   */
  loadLookup(endpoint: string, controlName: string): void {
    // this.reportService
    //   .getLookup('runreports/loanPurposeIdSelectAll?parameterType=true')
    //   .subscribe(data => console.log('data', data));


    this.reportService.getLookup(endpoint).subscribe({

      next: (data: any) => {
        let items: any[] = [];
        if (Array.isArray(data)) {
          items = data;
        }
        else if (data.pageItems) {
          items = data.pageItems;
        }
        else if (data.selectedCurrencyOptions) {
          items = data.selectedCurrencyOptions;
        }
        else if (data.selectedOfficeOptions) {
          items = data.selectedOfficeOptions;
        }
        else if (data.selectedLoanOfficerOptions) {
          items = data.selectedLoanOfficerOptions;
        }
        else if (data.selectedLoanProducts) {
          items = data.selectedLoanProducts;
        }
        // else if {data.}
        else if (data.columnHeaders && data.data) {
          items = data.data.map((row: any) => {
            const obj: any = {};
            data.columnHeaders.forEach((column: any, index: number) => {
              obj[column.columnName] = row.row[index];
            });

            return obj;

          });

        }
        else if (data.selectedGLAccounts) {
          items = data.selectedGLAccounts;
        }

        this.dropdownData[controlName] = items;

      },

      error: err => {
        console.log('error', err.message)
        this.snackBar.open('Failed to load report', 'Close', {
          duration: 5000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          panelClass: ['error-snackbar'],
        });
      }

    });

  }
  /**
   * Run report
   */
  runReport(): void {

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;

    this.reportService.runReport(
  this.report.reportName,
  this.form.getRawValue()
    ).subscribe({

      next: result => {

        this.reportResult = result;

        this.selectedStatus = 'Report Generated';

        this.hideModal = false;

        this.opened = false;

        this.loading = false;
        console.log(this.reportResult)

        this.cdr.detectChanges();

      },

      error: err => {

        console.error(err);

        this.selectedStatus = 'Failed';

        this.loading = false;

      }

    });

  }

  /**
   * Reset form
   */
  resetForm(): void {

    this.form.reset();

    this.reportResult = null;

    this.selectedStatus = '';

    this.hideModal = true;

    this.opened = true;

  }

  /**
   * Open email dialog
   */
  openEmailDialog(): void {

    this.dialog.open(EmailReport);

  }

  getOptionLabel(item: any): string {

    return (
      item.name ??
      item.displayName ??
      item.code ??
      item.currency ??
      item.label ??
      item.value ??
      item.id
    );

  }

  downloadCSV(): void {

  if (!this.reportResult) {
    return;
  }

  // Headers
  const headers = this.reportResult.columnHeaders
  .map((c: any) => c.columnName);

  // Rows
  const rows = this.reportResult.data.map(
    (r: any) => r.row
  );

  // Build CSV
  const csv = [
    headers.join(','),
    ...rows.map((row: any[]) =>
      row.map(value => `"${String(value ?? '').replace(/"/g, '""')}"`).join(',')
    )
  ].join('\n');

  // Download
  const blob = new Blob([csv], {
    type: 'text/csv;charset=utf-8;'
  });

  const url = window.URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `${this.name}.csv`;

  link.click();

  window.URL.revokeObjectURL(url);
console.log('Headers:', headers);
}

get pagedRows(): any[] {

  if (!this.reportResult?.data) {
    return [];
  }

  const start = this.pageIndex * this.pageSize;
  const end = start + this.pageSize;

  return this.reportResult.data.slice(start, end);

}

onPageChange(event: PageEvent): void {

  this.pageIndex = event.pageIndex;
  this.pageSize = event.pageSize;

}
}