import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { MaterialModule } from '../../material/material-module';
import { BarChart } from '../../components/bar-chart/bar-chart';
import { ReportService } from '../../services/reports';
import { ChangeDetectorRef } from '@angular/core';
import { ReportInterface } from '../../interface/report-interface';
import { AuthService } from '../../services/auth';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MaterialModule, BarChart],
  templateUrl: './dashboard.html',
})
export class Dashboard implements OnInit {
  dashboardData: ReportInterface[] = [];
  user: any = '';
  searchText = '';
  activeTab = '6m';
  loading = true;

  chartTabs = [
    { label: '6 months', value: '6m' },
    { label: '1 year', value: '1y' },
    { label: 'All time', value: 'all' },
  ];

  private reportService = inject(ReportService);
  private cdr = inject(ChangeDetectorRef);
  private authService = inject(AuthService)
  private snackBar = inject(MatSnackBar)

 ngOnInit(): void {
  if (!this.authService.isLoggedIn()) {
    this.authService.logout();
    return;
  }

  this.user = this.authService.getUserName();
  this.loadDashboardData();
}

  loadDashboardData(): void {
    this.reportService.getReports().subscribe({
      next: (data: ReportInterface[]) => {
        this.dashboardData = data;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.loading = false;
        this.snackBar.open('Insufficient privileges to perform this action', 'Close', {
          duration: 5000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          panelClass: ['error-snackbar'],
        });
      },
    });
  }


  onSearch(value: string): void {
    this.searchText = value;
  }

  getReportCount(): number {
    return this.dashboardData.length
  }

  get tableReportsCount(): number {
  return this.dashboardData.filter(report => report.reportType === 'Table').length;
}

  get pentahoReportsCount(): number {
  return this.dashboardData.filter(report => report.reportType === 'Pentaho').length;
}

  get smsReportsCount(): number {
  return this.dashboardData.filter(report => report.reportType === 'SMS').length;
}
}