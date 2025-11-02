import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-unauthorized',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule],
  template: `
    <div class="unauthorized-container">
      <mat-card class="unauthorized-card">
        <mat-icon class="error-icon">block</mat-icon>
        <h1>Access Denied</h1>
        <p>You don't have permission to access this page.</p>
        <p class="hint">Please contact your administrator if you believe this is an error.</p>
        <div class="actions">
          <button mat-raised-button color="primary" (click)="goBack()">
            <mat-icon>arrow_back</mat-icon>
            Go Back
          </button>
          <button mat-button (click)="goHome()">
            <mat-icon>home</mat-icon>
            Go to Dashboard
          </button>
        </div>
      </mat-card>
    </div>
  `,
  styles: [`
    .unauthorized-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 20px;
    }

    .unauthorized-card {
      max-width: 500px;
      padding: 60px 40px;
      text-align: center;
    }

    .error-icon {
      font-size: 120px;
      width: 120px;
      height: 120px;
      color: #F44336;
      margin: 0 auto 24px;
    }

    h1 {
      font-size: 32px;
      font-weight: 600;
      margin: 0 0 16px 0;
      color: rgba(0, 0, 0, 0.87);
    }

    p {
      font-size: 16px;
      margin: 0 0 12px 0;
      color: rgba(0, 0, 0, 0.6);
      line-height: 1.6;
    }

    .hint {
      font-size: 14px;
      color: rgba(0, 0, 0, 0.5);
      margin-bottom: 32px;
    }

    .actions {
      display: flex;
      gap: 12px;
      justify-content: center;
      flex-wrap: wrap;
    }

    .actions button {
      display: flex;
      align-items: center;
      gap: 8px;
    }
  `],
})
export class UnauthorizedComponent {
  private router = inject(Router);

  goBack(): void {
    window.history.back();
  }

  goHome(): void {
    this.router.navigate(['/dashboard']);
  }
}
