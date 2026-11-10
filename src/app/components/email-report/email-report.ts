import { Component, inject, NgModule } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MaterialModule } from '../../material/material-module';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';


@Component({
  selector: 'app-email-report',
  imports: [MaterialModule, ReactiveFormsModule, CommonModule ],
  templateUrl: './email-report.html',
})

export class EmailReport {

  data = inject<{ reportName: string; reportResult: string[] }>(MAT_DIALOG_DATA);

  constructor(private dialogRef: MatDialogRef<EmailReport>) {}

  disabled = true;

  email = new FormControl('', [Validators.required, Validators.email]);

  sendReport() {
    console.log('Sending report for:', this.data.reportResult);
    this.dialogRef.close();
  }

  cancel() {
    this.dialogRef.close();
  }
}
