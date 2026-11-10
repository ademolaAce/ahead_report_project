
import {
  HttpClient,
  HttpHeaders,
  HttpParams,
  HttpResponse,
} from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { REPORT_PARAMETER_MAP } from '../config/report-parameters';

import { ReportInterface } from '../interface/report-interface';
import { AccountInterface } from '../interface/account-interface';

@Injectable({
  providedIn: 'root',
})
export class ReportService {
  private readonly http = inject(HttpClient);

  private readonly baseUrl =
    'https://demobox.aheadbanker.com/fineract-provider/api/v1';

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('authKey');

    return new HttpHeaders({
      'Fineract-Platform-TenantId': 'default',
      ...(token ? { Authorization: `Basic ${token}` } : {}),
    });
  }

  getReports(): Observable<ReportInterface[]> {
    return this.http.get<ReportInterface[]>(
      `${this.baseUrl}/reports`,
      { headers: this.getHeaders() }
    );
  }

  getReportById(id: number): Observable<ReportInterface> {
    return this.http.get<ReportInterface>(
      `${this.baseUrl}/reports/${id}`,
      { headers: this.getHeaders() }
    );
  }

  getAccounts(): Observable<AccountInterface[]> {
    return this.http.get<AccountInterface[]>(
      `${this.baseUrl}/glaccounts`,
      { headers: this.getHeaders() }
    );
  }

  // Get lookup data for report parameters
  getLookup(endpoint: string): Observable<any> {
    const url = /^https?:\/\//i.test(endpoint)
      ? endpoint
      : `${this.baseUrl}/${endpoint.replace(/^\/+/, '')}`;

    return this.http.get<any>(url, {
      headers: this.getHeaders(),
    });
  }

//   runReport(
//     reportName: string,
//     values: Record<string, any>
//   ): Observable<HttpResponse<string>> {
//     let params = new HttpParams()
//       // .set('output-type', 'HTML')
//       // .set('tenantIdentifier', 'default')
//       // .set('locale', 'en')
//       // .set('dateFormat', 'dd MMMM yyyy');

//     Object.entries(values).forEach(([key, value]) => {
//       // Ignore empty parameters
//       if (
//         value === null ||
//         value === undefined ||
//         value === ''
//       ) {
//         return;
//       }

//       // Avoid adding R_ twice
//       const parameterName = this.getRequestParameterName(key);

//       params = params.set(parameterName, String(value));
//     });

//     const url = `${this.baseUrl}/runreports/${encodeURIComponent(reportName)}`;

//     console.log('Report name:', reportName);
//     console.log('Report values:', values);
//     console.log('Report request URL:', `${url}?${params.toString()}`);

//     return this.http.get(url, {
//       params,
//       headers: this.getHeaders(),
//       responseType: 'text',
//       observe: 'response',
//     });
//   }

//   // Format Fineract report parameter names
//   private getRequestParameterName(key: string): string {
//     return key.startsWith('R_') ? key : `R_${key}`;
//   }
// }


runReport(
  reportName: string,
  values: Record<string, any>
): Observable<HttpResponse<string>> {

  let params = new HttpParams();

  Object.entries(values).forEach(([key, value]) => {

    if (
      value === null ||
      value === undefined ||
      value === ''
    ) {
      return;
    }

    const parameterName =
      this.getRequestParameterName(key);

    params = params.set(
      parameterName,
      String(value)
    );

  });

  const url =
    `${this.baseUrl}/runreports/${encodeURIComponent(reportName)}`;

  console.log('Report name:', reportName);
  console.log('Original report values:', values);
  console.log('Final API parameters:', params.toString());
  console.log('Report request URL:', `${url}?${params.toString()}`);

  return this.http.get(url, {
    params,
    headers: this.getHeaders(),
    responseType: 'text',
    observe: 'response',
  });
}


// ==========================================
// MAP REPORT PARAMETER NAMES
// ==========================================

private getRequestParameterName(key: string): string {
  if (key.startsWith('R_')) {
    return key;
  }

  const config = REPORT_PARAMETER_MAP[key];

  const apiParameterName =
    config?.controlName ||
    config?.apiParameterName ||
    key;

  return apiParameterName.startsWith('R_')
    ? apiParameterName
    : `R_${apiParameterName}`;
}
}