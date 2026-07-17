import { Component, NgModule } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { MaterialModule } from '../../material/material-module';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';


@Component({
  selector: 'app-email-report',
  imports: [MaterialModule, ReactiveFormsModule, CommonModule ],
  templateUrl: './email-report.html',
})

export class EmailReport {
  constructor(private dialogRef: MatDialogRef<EmailReport>) {}

  disabled = true;

  email = new FormControl('', [Validators.required, Validators.email]);

  sendReport() {
    console.log('Sending report for:', this.email.value);
  }

  cancel() {
    this.dialogRef.close();
  }
}
