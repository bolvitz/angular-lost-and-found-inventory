import { Component, Inject, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Item } from '../../../core/models/item.model';

export interface ClaimDialogData {
  item: Item;
}

@Component({
  selector: 'app-claim-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <h2 mat-dialog-title>
      <mat-icon>done</mat-icon>
      Claim Item
    </h2>

    <mat-dialog-content>
      <div class="item-info">
        <div class="item-image">
          @if (data.item.images && data.item.images.length > 0) {
            <img [src]="getImageUrl(data.item.images[0].filePath)" [alt]="data.item.name" />
          } @else {
            <mat-icon>inventory_2</mat-icon>
          }
        </div>
        <div class="item-details">
          <h3>{{ data.item.name }}</h3>
          <p>{{ data.item.description }}</p>
          <p class="meta">{{ data.item.campus.name }} • Found: {{ formatDate(data.item.dateFound) }}</p>
        </div>
      </div>

      <mat-dialog-content>
        <p class="info-text">
          Please provide the information of the person claiming this item. This information
          will be recorded for verification purposes.
        </p>

        <form [formGroup]="claimForm" (ngSubmit)="onSubmit()">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Claimant Name</mat-label>
            <input
              matInput
              formControlName="claimedByName"
              placeholder="Full name of claimant"
              autocomplete="name"
              required
            />
            <mat-icon matPrefix>person</mat-icon>
            @if (claimForm.get('claimedByName')?.hasError('required') && claimForm.get('claimedByName')?.touched) {
              <mat-error>Claimant name is required</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Claimant Contact</mat-label>
            <input
              matInput
              formControlName="claimedByContact"
              placeholder="Phone number or email"
              autocomplete="tel email"
              required
            />
            <mat-icon matPrefix>contact_phone</mat-icon>
            @if (claimForm.get('claimedByContact')?.hasError('required') && claimForm.get('claimedByContact')?.touched) {
              <mat-error>Contact information is required</mat-error>
            }
            @if (claimForm.get('claimedByContact')?.hasError('pattern') && claimForm.get('claimedByContact')?.touched) {
              <mat-error>Please enter a valid phone number or email</mat-error>
            }
          </mat-form-field>

          @if (errorMessage()) {
            <div class="error-message">
              <mat-icon>error</mat-icon>
              <span>{{ errorMessage() }}</span>
            </div>
          }
        </form>
      </mat-dialog-content>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()" [disabled]="isSubmitting()">
        Cancel
      </button>
      <button
        mat-raised-button
        color="primary"
        (click)="onSubmit()"
        [disabled]="claimForm.invalid || isSubmitting()"
      >
        @if (isSubmitting()) {
          <mat-spinner diameter="20"></mat-spinner>
          <span>Processing...</span>
        } @else {
          <mat-icon>done</mat-icon>
          <span>Confirm Claim</span>
        }
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    h2 {
      display: flex;
      align-items: center;
      gap: 12px;
      color: #4CAF50;
    }

    h2 mat-icon {
      font-size: 28px;
      width: 28px;
      height: 28px;
    }

    .item-info {
      display: flex;
      gap: 16px;
      padding: 16px;
      background-color: #f5f5f5;
      border-radius: 8px;
      margin-bottom: 24px;
    }

    .item-image {
      width: 80px;
      height: 80px;
      border-radius: 8px;
      overflow: hidden;
      background-color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .item-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .item-image mat-icon {
      font-size: 40px;
      width: 40px;
      height: 40px;
      color: rgba(0, 0, 0, 0.4);
    }

    .item-details {
      flex: 1;
      min-width: 0;
    }

    .item-details h3 {
      margin: 0 0 8px 0;
      font-size: 16px;
      font-weight: 500;
      color: rgba(0, 0, 0, 0.87);
    }

    .item-details p {
      margin: 0 0 4px 0;
      font-size: 14px;
      color: rgba(0, 0, 0, 0.6);
    }

    .item-details .meta {
      font-size: 12px;
      color: rgba(0, 0, 0, 0.5);
    }

    mat-dialog-content {
      min-width: 500px;
      max-width: 600px;
    }

    .info-text {
      font-size: 14px;
      color: rgba(0, 0, 0, 0.6);
      line-height: 1.6;
      margin-bottom: 24px;
    }

    .full-width {
      width: 100%;
      margin-bottom: 16px;
    }

    .error-message {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px;
      background-color: #ffebee;
      color: #c62828;
      border-radius: 4px;
      margin-top: 16px;
      font-size: 14px;
    }

    .error-message mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    mat-dialog-actions {
      padding: 16px 24px;
    }

    mat-dialog-actions button {
      min-width: 100px;
    }

    mat-dialog-actions button[color="primary"] {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }

    @media (max-width: 600px) {
      mat-dialog-content {
        min-width: unset;
        width: 100%;
      }

      .item-info {
        flex-direction: column;
      }

      .item-image {
        width: 100%;
        height: 150px;
      }
    }
  `],
})
export class ClaimDialogComponent {
  private fb = inject(FormBuilder);
  public dialogRef = inject(MatDialogRef<ClaimDialogComponent>);

  isSubmitting = signal(false);
  errorMessage = signal<string | null>(null);

  // Phone or email validation pattern
  private contactPattern = /^([0-9\s\-\+\(\)]+|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})$/;

  claimForm: FormGroup = this.fb.group({
    claimedByName: ['', [Validators.required, Validators.minLength(2)]],
    claimedByContact: ['', [Validators.required, Validators.pattern(this.contactPattern)]],
  });

  constructor(@Inject(MAT_DIALOG_DATA) public data: ClaimDialogData) {}

  formatDate(date: Date | string): string {
    const d = new Date(date);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  getImageUrl(filePath: string): string {
    return `http://localhost:3000/${filePath}`;
  }

  onSubmit(): void {
    if (this.claimForm.invalid) {
      this.claimForm.markAllAsTouched();
      return;
    }

    const claimData = this.claimForm.value;
    this.dialogRef.close(claimData);
  }

  onCancel(): void {
    this.dialogRef.close(null);
  }
}
