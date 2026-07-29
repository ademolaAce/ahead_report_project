import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import {FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';

import { MaterialModule } from '../../material/material-module';
import { ButtonComponent } from '../../components/button/button';
import { EmailReport } from '../../components/email-report/email-report';

import { ReportService } from '../../services/reports';
import { REPORT_PARAMETER_MAP } from '../../config/report-parameters';
import { ReportInterface } from '../../interface/report-interface';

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

  ngOnInit(): void {

    this.route.params.subscribe(params => {
      this.reportId = Number(params['id']);
      this.loadReport();
    });

  }

  /**
   * Load report
   */
  loadReport(): void {
    this.loading = true;
    this.reportService.getReportById(this.reportId).subscribe({
      next: report => {
        this.report = report;
        this.name = report.reportName;
        this.parameters = report.reportParameters ?? [];
        this.cdr.detectChanges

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
   * Build dynamic form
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

  }

  /**
   * Load dropdown data
   */
  loadDropdowns(): void {
    this.loadedEndpoints.clear();
    this.parameters.forEach(parameter => {
      const config = this.parameterMap[parameter.parameterName];
      if (!config?.endpoint) {
        return;
      }
      if (this.loadedEndpoints.has(config.endpoint)) {
        return;

      }
      this.loadedEndpoints.add(config.endpoint);
      this.loadLookup(
        config.endpoint,
        config.controlName
      );

    });

  }

  /**
   * Generic lookup loader
   */
  loadLookup(
    endpoint: string,
    controlName: string
  ): void {

    this.reportService.getLookup(endpoint).subscribe({

      next: data => {

        this.dropdownData = {

          ...this.dropdownData,

          [controlName]: data

        };

      },

      error: err => {

        console.error(
          `Failed loading ${endpoint}`,
          err
        );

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

}