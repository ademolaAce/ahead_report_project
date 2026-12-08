import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';

import { BarChart } from '../../components/bar-chart/bar-chart';
import { ReportInterface } from '../../interface/report-interface';
import { MaterialModule } from '../../material/material-module';
import { AuthService } from '../../services/auth';
import { ReportService } from '../../services/reports';

interface ReportCounts {
  table: number;
  pentaho: number;
  sms: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MaterialModule, BarChart],
  templateUrl: './dashboard.html',
})
export class Dashboard implements OnInit {
  private readonly reportService = inject(ReportService);
  private readonly authService = inject(AuthService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  reports: ReportInterface[] = [];
  reportCounts: ReportCounts = { table: 0, pentaho: 0, sms: 0 };

  user: string | null = null;
  loading = true;
  searchText = '';

  ngOnInit(): void {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/']);
      return;
    }

    this.user = this.authService.getUserName();
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.loading = true;

    this.reportService
      .getReports()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: reports => {
          this.reports = reports;
          this.reportCounts = this.countByType(reports);
          this.loading = false;
        },
        error: (error: HttpErrorResponse) => {
          this.loading = false;
          this.handleDashboardError(error);
        },
      });
  }

  // One pass over the list instead of one filter per type.
  private countByType(reports: ReportInterface[]): ReportCounts {
    const counts: ReportCounts = { table: 0, pentaho: 0, sms: 0 };

    for (const report of reports) {
      const type = report.reportType?.trim().toLowerCase();
      if (type === 'table' || type === 'pentaho' || type === 'sms') {
        counts[type]++;
      }
    }

    return counts;
  }

  share(reportId: number): void {
    // TODO: implement sharing.
    this.snackBar.open(`Sharing is not available yet (report ${reportId}).`, 'Close', {
      duration: 3000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
    });
  }

  private handleDashboardError(error: HttpErrorResponse): void {
    let message = 'Unable to load dashboard reports.';

    switch (error.status) {
      case 0:
        message = 'Unable to connect to the API Gateway. Check your network or CORS configuration.';
        break;

      case 401:
        this.snackBar.open('Your session has expired. Please log in again.', 'Close', {
          duration: 5000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
        });
        this.authService.logout();
        return;

      case 403:
        message = 'You do not have permission to access these reports.';
        break;

      case 404:
        message = 'The reports endpoint could not be found.';
        break;

      case 500:
        message = 'An internal server error occurred.';
        break;

      default:
        message = error.error?.message || message;
        break;
    }

    this.snackBar.open(message, 'Close', {
      duration: 5000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: ['error-snackbar'],
    });
  }

  // SEARCH AND FILTER

  onSearch(value: string): void {
    this.searchText = value;
  }

  get filteredReports(): ReportInterface[] {
    const search = this.searchText.trim().toLowerCase();

    if (!search) {
      return this.reports;
    }

    return this.reports.filter(r =>
      [r.reportName, r.reportType, r.reportCategory, r.description].some(value =>
        (value ?? '').toLowerCase().includes(search)
      )
    );
  }

  // Kept under its old name so dashboard.html needs no change.
  get getReportCount(): number {
    return this.reports.length;
  }
}