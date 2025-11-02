import { Component, OnInit, inject, signal, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { UsersService } from '../../../core/services/users.service';
import { User, UserRole, CreateUserDto } from '../../../core/models/user.model';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { ConfirmationDialogComponent } from '../../../shared/components/confirmation-dialog/confirmation-dialog.component';

@Component({
  selector: 'app-user-form-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
  ],
  template: `
    <h2 mat-dialog-title>{{ data.user ? 'Edit User' : 'Add New User' }}</h2>
    <mat-dialog-content>
      <form [formGroup]="userForm">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Full Name</mat-label>
          <input matInput formControlName="fullName" required />
          <mat-icon matPrefix>person</mat-icon>
          @if (userForm.get('fullName')?.hasError('required') && userForm.get('fullName')?.touched) {
            <mat-error>Full name is required</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Email</mat-label>
          <input matInput type="email" formControlName="email" required />
          <mat-icon matPrefix>email</mat-icon>
          @if (userForm.get('email')?.hasError('required') && userForm.get('email')?.touched) {
            <mat-error>Email is required</mat-error>
          }
          @if (userForm.get('email')?.hasError('email') && userForm.get('email')?.touched) {
            <mat-error>Invalid email format</mat-error>
          }
        </mat-form-field>

        @if (!data.user) {
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Password</mat-label>
            <input matInput type="password" formControlName="password" required />
            <mat-icon matPrefix>lock</mat-icon>
            @if (userForm.get('password')?.hasError('required') && userForm.get('password')?.touched) {
              <mat-error>Password is required</mat-error>
            }
            @if (userForm.get('password')?.hasError('minlength') && userForm.get('password')?.touched) {
              <mat-error>Password must be at least 6 characters</mat-error>
            }
          </mat-form-field>
        }

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Role</mat-label>
          <mat-select formControlName="role" required>
            <mat-option [value]="UserRole.VIEWER">Viewer</mat-option>
            <mat-option [value]="UserRole.STAFF">Staff</mat-option>
            <mat-option [value]="UserRole.ADMIN">Admin</mat-option>
          </mat-select>
          <mat-icon matPrefix>badge</mat-icon>
          @if (userForm.get('role')?.hasError('required') && userForm.get('role')?.touched) {
            <mat-error>Role is required</mat-error>
          }
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">Cancel</button>
      <button mat-raised-button color="primary" (click)="onSubmit()" [disabled]="userForm.invalid">
        {{ data.user ? 'Update' : 'Create' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    mat-dialog-content {
      min-width: 400px;
      padding: 20px 24px;
    }

    .full-width {
      width: 100%;
      margin-bottom: 16px;
    }
  `],
})
export class UserFormDialogComponent {
  private fb = inject(FormBuilder);

  UserRole = UserRole;

  userForm: FormGroup;

  constructor(
    @Inject(MatDialogRef) public dialogRef: MatDialogRef<UserFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    const passwordValidators = this.data.user
      ? []
      : [Validators.required, Validators.minLength(6)];

    this.userForm = this.fb.group({
      fullName: [this.data.user?.fullName || '', Validators.required],
      email: [this.data.user?.email || '', [Validators.required, Validators.email]],
      password: ['', passwordValidators],
      role: [this.data.user?.role || UserRole.VIEWER, Validators.required],
    });
  }

  onSubmit(): void {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    const formValue = this.userForm.value;
    const userData: any = {
      fullName: formValue.fullName,
      email: formValue.email,
      role: formValue.role,
    };

    if (!this.data.user && formValue.password) {
      userData.password = formValue.password;
    }

    this.dialogRef.close(userData);
  }

  onCancel(): void {
    this.dialogRef.close(null);
  }
}

@Component({
  selector: 'app-users-list',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatSnackBarModule,
    MatChipsModule,
    LoadingSpinnerComponent,
  ],
  template: `
    <div class="users-list-container">
      <div class="page-header">
        <h1 class="page-title">User Management</h1>
        <button mat-raised-button color="primary" (click)="openUserDialog()">
          <mat-icon>add</mat-icon>
          Add User
        </button>
      </div>

      @if (isLoading()) {
        <app-loading-spinner message="Loading users..."></app-loading-spinner>
      } @else {
        @if (users().length === 0) {
          <mat-card class="empty-state">
            <mat-icon>people</mat-icon>
            <h3>No users found</h3>
            <p>Click "Add User" to create your first user.</p>
          </mat-card>
        } @else {
          <mat-card class="table-card">
            <table mat-table [dataSource]="users()" class="users-table">
              <!-- Name Column -->
              <ng-container matColumnDef="name">
                <th mat-header-cell *matHeaderCellDef>Name</th>
                <td mat-cell *matCellDef="let user">
                  <div class="user-cell">
                    <mat-icon>account_circle</mat-icon>
                    <div class="user-info">
                      <strong>{{ user.fullName }}</strong>
                      <span class="email">{{ user.email }}</span>
                    </div>
                  </div>
                </td>
              </ng-container>

              <!-- Role Column -->
              <ng-container matColumnDef="role">
                <th mat-header-cell *matHeaderCellDef>Role</th>
                <td mat-cell *matCellDef="let user">
                  <mat-chip [ngClass]="getRoleClass(user.role)">
                    {{ formatRole(user.role) }}
                  </mat-chip>
                </td>
              </ng-container>

              <!-- Status Column -->
              <ng-container matColumnDef="status">
                <th mat-header-cell *matHeaderCellDef>Status</th>
                <td mat-cell *matCellDef="let user">
                  <mat-chip [ngClass]="user.isActive ? 'status-active' : 'status-inactive'">
                    {{ user.isActive ? 'Active' : 'Inactive' }}
                  </mat-chip>
                </td>
              </ng-container>

              <!-- Last Login Column -->
              <ng-container matColumnDef="lastLogin">
                <th mat-header-cell *matHeaderCellDef>Last Login</th>
                <td mat-cell *matCellDef="let user">
                  {{ user.lastLogin ? formatDateTime(user.lastLogin) : 'Never' }}
                </td>
              </ng-container>

              <!-- Actions Column -->
              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef>Actions</th>
                <td mat-cell *matCellDef="let user">
                  <div class="action-buttons">
                    <button mat-icon-button (click)="openUserDialog(user)">
                      <mat-icon>edit</mat-icon>
                    </button>
                    <button mat-icon-button color="warn" (click)="deleteUser(user)">
                      <mat-icon>delete</mat-icon>
                    </button>
                  </div>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns" class="user-row"></tr>
            </table>
          </mat-card>
        }
      }
    </div>
  `,
  styles: [`
    .users-list-container {
      max-width: 1200px;
      margin: 0 auto;
    }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }

    .page-title {
      font-size: 28px;
      font-weight: 500;
      margin: 0;
      color: rgba(0, 0, 0, 0.87);
    }

    .table-card {
      overflow: hidden;
    }

    .users-table {
      width: 100%;
    }

    .user-cell {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .user-cell mat-icon {
      font-size: 40px;
      width: 40px;
      height: 40px;
      color: rgba(0, 0, 0, 0.4);
    }

    .user-info {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .user-info strong {
      font-size: 14px;
      font-weight: 500;
    }

    .user-info .email {
      font-size: 12px;
      color: rgba(0, 0, 0, 0.6);
    }

    mat-chip {
      font-size: 12px;
      font-weight: 500;
      min-height: 24px;
    }

    .role-admin {
      background-color: #F44336 !important;
      color: white !important;
    }

    .role-staff {
      background-color: #2196F3 !important;
      color: white !important;
    }

    .role-viewer {
      background-color: #9E9E9E !important;
      color: white !important;
    }

    .status-active {
      background-color: #4CAF50 !important;
      color: white !important;
    }

    .status-inactive {
      background-color: #9E9E9E !important;
      color: white !important;
    }

    .action-buttons {
      display: flex;
      gap: 4px;
    }

    .user-row {
      cursor: default;
    }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px 20px;
      text-align: center;
    }

    .empty-state mat-icon {
      font-size: 80px;
      width: 80px;
      height: 80px;
      color: rgba(0, 0, 0, 0.2);
      margin-bottom: 16px;
    }

    .empty-state h3 {
      font-size: 20px;
      font-weight: 500;
      margin: 0 0 8px 0;
      color: rgba(0, 0, 0, 0.6);
    }

    .empty-state p {
      font-size: 14px;
      margin: 0 0 24px 0;
      color: rgba(0, 0, 0, 0.4);
    }

    @media (max-width: 768px) {
      .page-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 16px;
      }

      .users-table {
        font-size: 12px;
      }
    }
  `],
})
export class UsersListComponent implements OnInit {
  private usersService = inject(UsersService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  isLoading = signal(false);
  users = signal<User[]>([]);

  displayedColumns = ['name', 'role', 'status', 'lastLogin', 'actions'];

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.isLoading.set(true);

    this.usersService.getAll().subscribe({
      next: (users) => {
        this.users.set(users);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading users:', error);
        this.snackBar.open('Failed to load users', 'Close', { duration: 3000 });
        this.isLoading.set(false);
      },
    });
  }

  openUserDialog(user?: User): void {
    const dialogRef = this.dialog.open(UserFormDialogComponent, {
      width: '500px',
      data: { user },
    });

    dialogRef.afterClosed().subscribe((userData) => {
      if (userData) {
        if (user) {
          this.updateUser(user.id, userData);
        } else {
          this.createUser(userData);
        }
      }
    });
  }

  createUser(userData: CreateUserDto): void {
    this.usersService.create(userData).subscribe({
      next: () => {
        this.snackBar.open('User created successfully', 'Close', { duration: 3000 });
        this.loadUsers();
      },
      error: (error) => {
        console.error('Error creating user:', error);
        this.snackBar.open('Failed to create user', 'Close', { duration: 3000 });
      },
    });
  }

  updateUser(id: string, userData: Partial<CreateUserDto>): void {
    this.usersService.update(id, userData).subscribe({
      next: () => {
        this.snackBar.open('User updated successfully', 'Close', { duration: 3000 });
        this.loadUsers();
      },
      error: (error) => {
        console.error('Error updating user:', error);
        this.snackBar.open('Failed to update user', 'Close', { duration: 3000 });
      },
    });
  }

  deleteUser(user: User): void {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      data: {
        title: 'Delete User',
        message: `Are you sure you want to delete user "${user.fullName}"? This action cannot be undone.`,
        confirmText: 'Delete',
        cancelText: 'Cancel',
        type: 'danger',
      },
    });

    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.usersService.delete(user.id).subscribe({
          next: () => {
            this.snackBar.open('User deleted successfully', 'Close', { duration: 3000 });
            this.loadUsers();
          },
          error: (error) => {
            console.error('Error deleting user:', error);
            this.snackBar.open('Failed to delete user', 'Close', { duration: 3000 });
          },
        });
      }
    });
  }

  formatRole(role: UserRole): string {
    return role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();
  }

  getRoleClass(role: UserRole): string {
    return `role-${role}`;
  }

  formatDateTime(date: Date | string): string {
    const d = new Date(date);
    return d.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}
