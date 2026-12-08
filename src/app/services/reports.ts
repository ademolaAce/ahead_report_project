import {
  HttpClient,
  HttpHeaders,
  HttpParams,
  HttpResponse,
} from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { REPORT_PARAMETER_MAP } from '../config/report-parameters';
import { AccountInterface } from '../interface/account-interface';
import { ApiResponse } from '../interface/api-response';
import { ReportInterface } from '../interface/report-interface';
import { environment } from '../../../environment/environment.development';

export type ReportOutputType = 'pentaho' | 'table';

@Injectable({
  providedIn: 'root',
})
export class ReportService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiGatewayUrl.replace(/\/+$/, '');
  private readonly tenantId = 'default';

  // private getHeaders(): HttpHeaders {
  //   let headers = new HttpHeaders({
  //     'Fineract-Platform-TenantId': this.tenantId,
  //   });

  //   const sessionId =
  //     typeof sessionStorage !== 'undefined'
  //       ? sessionStorage.getItem('session_id')
  //       : null;

  //   if (environment.apiKey) {
  //     headers = headers.set('X-API-Key', environment.apiKey);
  //   }

  //   if (sessionId) {
  //     headers = headers.set('X-Session-ID', sessionId);
  //   }

  //   return headers;
  // }

  getReports(): Observable<ReportInterface[]> {
    return this.http
      .get<ApiResponse<ReportInterface[]> | ReportInterface[]>(
        `${this.baseUrl}/reports`,
        // { headers: this.getHeaders() }
      )
      .pipe(
        map(response => {
          const list = Array.isArray(response)
            ? response
            : (response as ApiResponse<ReportInterface[]> | null)?.data;

          return Array.isArray(list) ? list : [];
        })
      );
  }

  getReportById(id: number): Observable<ReportInterface> {
    return this.http
      .get<ApiResponse<ReportInterface> | ReportInterface>(
        `${this.baseUrl}/reports/${encodeURIComponent(id)}`,
        // { headers: this.getHeaders() }
      )
      .pipe(
        map(response => {
          const report =
            (response as ApiResponse<ReportInterface> | null)?.data ??
            response;

          if (!report || typeof report !== 'object') {
            throw new Error('The server returned an invalid report definition.');
          }

          return report as ReportInterface;
        })
      );
  }

  getAccounts(): Observable<AccountInterface[]> {
    return this.http
      .get<ApiResponse<AccountInterface[]> | AccountInterface[]>(
        `${this.baseUrl}/glaccounts`,
        // { headers: this.getHeaders() }
      )
      .pipe(
        map(response => {
          const accounts = Array.isArray(response)
            ? response
            : (response as ApiResponse<AccountInterface[]> | null)?.data;

          return Array.isArray(accounts) ? accounts : [];
        })
      );
  }

  getLookup<T = unknown>(endpoint: string): Observable<T> {
    const appOrigin =
      typeof window !== 'undefined'
        ? window.location.origin
        : 'http://localhost';

    const base = new URL(`${this.baseUrl}/`, appOrigin);

    const url = /^https?:\/\//i.test(endpoint)
      ? new URL(endpoint)
      : new URL(endpoint.replace(/^\/+/, ''), base);

    // Never forward gateway credentials to a different origin.
    const isGatewayUrl = url.origin === base.origin;

    return this.http.get<T>(url.toString(), {
      // headers: isGatewayUrl ? this.getHeaders() : new HttpHeaders(),
    });
  }

  runReport(
    reportName: string,
    values: Record<string, unknown>,
    reportType?: ReportOutputType
  ): Observable<HttpResponse<string>> {
    let params = new HttpParams()
    if (reportType === 'pentaho') {
      params = params.set('output-type', 'HTML');
      params = params.set('tenantIdentifier', 'default');
      params = params.set('locale', 'en');   
    }

    for (const [key, value] of Object.entries(values)) {
      if (value === null || value === undefined || value === '') {
        continue;
      }

      params = params.set(
        this.getRequestParameterName(key),
        String(value)
      );
    }

    const url = `${this.baseUrl}/runreports/${encodeURIComponent(reportName)}`;

    // console.log('Executing report:', {
    //   reportName,
    //   reportType: reportType ?? 'server default',
    //   parameterNames: params.keys(),
    // });

    return this.http.get(url, {
      params,
      // headers: this.getHeaders(),
      responseType: 'text',
      observe: 'response',
    });
  }

  private getRequestParameterName(key: string): string {
    const parameterKey = key.trim();

    if (/^R_/i.test(parameterKey)) {
      return parameterKey;
    }

    const config = REPORT_PARAMETER_MAP[parameterKey];

    const apiParameterName = (
      config?.apiParameterName ??
      config?.controlName ??
      parameterKey
    ).trim();

    return /^R_/i.test(apiParameterName)
      ? apiParameterName
      : `R_${apiParameterName}`;
  }
}
