import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AccountInterface } from '../../interface/account-interface';
import { ReportService } from '../../services/reports';
import { MaterialModule } from '../../material/material-module';
import { PageEvent } from '@angular/material/paginator';

@Component({
  selector: 'app-chart-accounts',
  standalone: true,
  imports: [CommonModule, MaterialModule],
  templateUrl: './chart-accounts.html'
})
export class ChartAccounts implements OnInit {

  accounts: AccountInterface[] = [];
  pagedAccounts: AccountInterface[] = [];

  totalItems = 0;
  pageSize = 10;
  pageIndex = 0;

  private reportService = inject(ReportService);
  private cdr = inject(ChangeDetectorRef)

  ngOnInit(): void {
    this.loadAccounts();
  }

  loadAccounts(): void {
    this.reportService.getAccounts().subscribe({
      next: (res) => {
        this.accounts = res;
        this.totalItems = res.length;
        console.log(this.totalItems)
        this.updatePagedAccounts();
        this.cdr.detectChanges()
      }
    });
  }

  updatePagedAccounts(): void {
    const start = this.pageIndex * this.pageSize;
    const end = start + this.pageSize;
    this.pagedAccounts = this.accounts.slice(start, end);
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.updatePagedAccounts();
  }
}