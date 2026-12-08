import { Component, OnInit, ViewChild, inject } from '@angular/core';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartType } from 'chart.js';
import { ReportService } from '../../services/reports';
import {  ReportInterface } from '../../interface/report-interface';
import { DashboardInterface } from '../../interface/dashboard-interface';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-bar-chart',
  standalone: true,
  imports: [BaseChartDirective],
  templateUrl: './bar-chart.html',
})
export class BarChart implements OnInit {

  @ViewChild(BaseChartDirective)
  chart?: BaseChartDirective;

  private reportService = inject(ReportService);
  private snackBar = inject(MatSnackBar)

  reportData: ReportInterface[] = [];

  len = 0;
  tableTotal = 0;
  pentahoTotal = 0;
  smsTotal = 0;

  barChartType: ChartType = 'line';

  barChartData: ChartConfiguration<'line'>['data'] = {
    labels: ['Table', 'Pentaho', 'SMS'],
    datasets: [
      {
        label: 'Reports',
        data: [0, 0, 0],
        backgroundColor: [
          '#3B82F6',
          '#10B981',
          '#F59E0B'
        ],
        borderColor: [
          '#2563EB',
          '#059669',
          '#D97706'
        ],
        borderWidth: 1
      }
    ]
  };

  chartOptions: ChartConfiguration<'line'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          precision: 0
        }
      }
    }
  };

  ngOnInit(): void {
    this.loadReport();
  }

  loadReport(): void {
    this.reportService.getReports().subscribe({
      next: (data: ReportInterface[]) => {

        this.reportData = data;
        this.len = data.length;

        this.tableTotal = data.filter(
          report => report.reportType === 'Table'
        ).length;

        this.pentahoTotal = data.filter(
          report => report.reportType === 'Pentaho'
        ).length;

        this.smsTotal = data.filter(
          report => report.reportType === 'SMS'
        ).length; 

        // Update the existing chart data
        this.barChartData.datasets[0].data = [
          this.tableTotal,
          this.pentahoTotal,
          this.smsTotal
        ];

        // Redraw the chart
        this.chart?.update();

        // console.log(this.barChartData.datasets[0].data);
      },
      error: (err) => {
        this.snackBar.open(err, 'Close', {
                duration: 5000,
                horizontalPosition: 'center',
                verticalPosition: 'top',
                panelClass: ['error-snackbar'],
              });
      }
    });
  }
}