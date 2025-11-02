import { ErrorHandler, Injectable, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';

@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  private snackBar = inject(MatSnackBar);
  private router = inject(Router);

  handleError(error: Error | HttpErrorResponse): void {
    let errorMessage = 'An unexpected error occurred';
    let shouldLog = true;

    if (error instanceof HttpErrorResponse) {
      // Server-side or network error
      if (!navigator.onLine) {
        errorMessage = 'No internet connection';
      } else if (error.status === 0) {
        errorMessage = 'Unable to connect to server';
      } else if (error.status === 401) {
        errorMessage = 'Unauthorized access. Please log in again.';
        // Redirect to login page
        this.router.navigate(['/login']);
      } else if (error.status === 403) {
        errorMessage = 'Access forbidden';
      } else if (error.status === 404) {
        errorMessage = 'Resource not found';
      } else if (error.status >= 500) {
        errorMessage = 'Server error. Please try again later.';
      } else {
        errorMessage = error.error?.message || error.message || errorMessage;
      }
    } else if (error instanceof Error) {
      // Client-side error
      errorMessage = error.message || errorMessage;
    }

    // Show user-friendly error message
    this.snackBar.open(errorMessage, 'Close', {
      duration: 5000,
      panelClass: ['error-snackbar'],
      horizontalPosition: 'center',
      verticalPosition: 'top',
    });

    // Log error to console in development mode
    if (shouldLog) {
      console.error('Global Error Handler:', error);

      // In production, you would send this to a logging service
      // this.loggingService.logError(error);
    }
  }
}
