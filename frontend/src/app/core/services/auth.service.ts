import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, BehaviorSubject } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoginCredentials, LoginResponse, User } from '../models/user.model';
import { SecureStorageService } from './secure-storage.service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private storage = inject(SecureStorageService);

  private readonly TOKEN_KEY = 'auth_token';
  private readonly USER_KEY = 'current_user';

  // Signals for reactive state management
  currentUser = signal<User | null>(this.getUserFromStorage());
  isAuthenticated = signal<boolean>(this.hasToken());

  private apiUrl = `${environment.apiUrl}/auth`;

  constructor() {
    // Initialize authentication state on service creation
    this.checkAuthStatus();
  }

  login(credentials: LoginCredentials): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, credentials).pipe(
      tap((response) => {
        this.setSession(response);
      })
    );
  }

  logout(): void {
    this.storage.removeItem(this.TOKEN_KEY);
    this.storage.removeItem(this.USER_KEY);
    this.currentUser.set(null);
    this.isAuthenticated.set(false);
    this.router.navigate(['/login']);
  }

  validateToken(): Observable<{ valid: boolean; user: User }> {
    return this.http.post<{ valid: boolean; user: User }>(`${this.apiUrl}/validate`, {}).pipe(
      tap((response) => {
        if (response.valid) {
          this.currentUser.set(response.user);
          this.isAuthenticated.set(true);
          this.saveUserToStorage(response.user);
        }
      })
    );
  }

  getToken(): string | null {
    return this.storage.getItem(this.TOKEN_KEY);
  }

  hasToken(): boolean {
    return !!this.getToken();
  }

  hasRole(roles: string[]): boolean {
    const user = this.currentUser();
    return user ? roles.includes(user.role) : false;
  }

  private setSession(authResult: LoginResponse): void {
    this.storage.setItem(this.TOKEN_KEY, authResult.access_token);
    this.storage.setObject(this.USER_KEY, authResult.user);
    this.currentUser.set(authResult.user);
    this.isAuthenticated.set(true);
  }

  private getUserFromStorage(): User | null {
    return this.storage.getObject<User>(this.USER_KEY);
  }

  private saveUserToStorage(user: User): void {
    this.storage.setObject(this.USER_KEY, user);
  }

  private checkAuthStatus(): void {
    if (this.hasToken()) {
      this.validateToken().subscribe({
        error: () => {
          this.logout();
        },
      });
    }
  }
}
