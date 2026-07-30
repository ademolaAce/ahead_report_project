import { Component, EventEmitter, OnInit, Output, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PageEvent } from '@angular/material/paginator';

import { MaterialModule } from '../../material/material-module';
import { SearchBtn } from '../../components/search-btn/search-btn';

import { AuthService } from '../../services/auth';
import { ReportService } from '../../services/reports';

import { ReportInterface } from '../../interface/report-interface';

@Component({
  selector: 'app-department',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MaterialModule],
  templateUrl: './department.html'
})
export class Department implements OnInit {

  private reportService = inject(ReportService);
  private authService = inject(AuthService);

  user: any = '';

  reports = signal<ReportInterface[]>([]);

  searchText = signal('');
  selectedCategory = signal('All Categories');
  selectedSort = signal('All');

  pageIndex = signal(0);
  pageSize = signal(10);

  ngOnInit(): void {
    this.user = this.authService.getUserName();
    this.getReports();
  }

  getReports(): void {
    this.reportService.getReports().subscribe({
      next: reports => {
        this.reports.set(reports);
      },
      error: error => {
        console.error('Unable to load reports', error);
      }
    });
  }

  filteredReports = computed(() => {
    let list = [...this.reports()];
    const search = this.searchText().trim().toLowerCase();
    if (search) {
      list = list.filter(report =>
        report.reportName.toLowerCase().includes(search) ||
        report.reportCategory?.toLowerCase().includes(search) ||
        report.reportType.toLowerCase().includes(search)
      );
    }

    if (this.selectedCategory() !== 'All Categories') {
      list = list.filter(report =>
        report.reportCategory === this.selectedCategory()
      );
    }

    if (this.selectedSort() !== 'All') {
      list = list.filter(report =>
        report.reportType === this.selectedSort()
      );
    }
    return list;
  });

  totalItems = computed(() => this.filteredReports().length);

  pagedReports = computed(() => {
    const start = this.pageIndex() * this.pageSize();
    return this.filteredReports().slice(
      start,
      start + this.pageSize()
    );

  });

  onSearch(value: string): void {
    this.searchText.set(value);
    this.pageIndex.set(0);
  }

  selectCategory(category: string): void {
    this.selectedCategory.set(category);
    this.pageIndex.set(0);
  }

  selectSort(type: string): void {
    this.selectedSort.set(type);
    this.pageIndex.set(0);

  }

  onPageChange(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
  }



}