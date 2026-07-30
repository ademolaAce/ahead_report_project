import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { ReportInterface } from '../interface/report-interface';
import { AccountInterface } from '../interface/account-interface';

@Injectable({
  providedIn: 'root'
})
export class ReportService {

  private readonly http = inject(HttpClient);

  private readonly baseUrl =
    'https://train.aheadbanker.com/fineract-provider/api/v1';

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('authKey');
    // console.log(token)

    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Fineract-Platform-TenantId': 'default',
      'Authorization': `Basic ${token}`
    });
  }

  /**
   * Get all reports
   */
  getReports(): Observable<ReportInterface[]> {
    return this.http.get<ReportInterface[]>(
      `${this.baseUrl}/reports`,
      {
        headers: this.getHeaders()
      }
    );
  }

  /**
   * Get report by ID
   */
  getReportById(id: number): Observable<ReportInterface> {
    return this.http.get<ReportInterface>(
      `${this.baseUrl}/reports/${id}`,
      {
        headers: this.getHeaders()
      }
    );
  }

  /**
   * Get GL Accounts
   */
  getAccounts(): Observable<AccountInterface[]> {
    return this.http.get<AccountInterface[]>(
      `${this.baseUrl}/glaccounts`,
      {
        headers: this.getHeaders()
      }
    );
  }

  /**
   * Generic lookup
   */
//   getLookup(endpoint: string): Observable<any> {
//   return this.http.get<any>(
//     `${this.baseUrl}/${endpoint}`
//   );
// }
  getLookup(endpoint: string): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.baseUrl}/${endpoint}`,
      {
        headers: this.getHeaders()
      }
    );
  }


  /**
   * Run report
   */
  runReport(reportName: string, values: Record<string, any>): Observable<any> {
    let params = new HttpParams();
    Object.entries(values).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        params = params.set(`R_${key}`, String(value));
      }
    });

    return this.http.get<any>(
      `${this.baseUrl}/runreports/${encodeURIComponent(reportName)}`,
      {
        params,
        headers: this.getHeaders()
      }
    );
  }
}