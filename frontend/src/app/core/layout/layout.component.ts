import { Component, inject, signal, computed } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { AuthService } from '../services/auth.service';
import { UserRole } from '../models/user.model';

interface NavItem {
  label: string;
  icon: string;
  route: string;
  roles?: UserRole[];
}

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatDividerModule,
  ],
  template: `
    <mat-sidenav-container class="sidenav-container">
      <mat-sidenav
        #drawer
        class="sidenav"
        [attr.role]="isMobile() ? 'dialog' : 'navigation'"
        [mode]="isMobile() ? 'over' : 'side'"
        [opened]="!isMobile()"
      >
        <div class="sidenav-header">
          <mat-icon class="app-icon">church</mat-icon>
          <h2>Cathedral of Praise</h2>
        </div>

        <mat-nav-list>
          @for (item of visibleNavItems(); track item.route) {
            <a
              mat-list-item
              [routerLink]="item.route"
              routerLinkActive="active"
              (click)="isMobile() && drawer.close()"
            >
              <mat-icon matListItemIcon>{{ item.icon }}</mat-icon>
              <span matListItemTitle>{{ item.label }}</span>
            </a>
          }
        </mat-nav-list>

        <div class="sidenav-footer">
          <mat-divider></mat-divider>
          <div class="user-info">
            <mat-icon>account_circle</mat-icon>
            <div class="user-details">
              <span class="user-name">{{ currentUser()?.fullName }}</span>
              <span class="user-role">{{ formatRole(currentUser()?.role) }}</span>
            </div>
          </div>
        </div>
      </mat-sidenav>

      <mat-sidenav-content>
        <mat-toolbar color="primary" class="toolbar">
          @if (isMobile()) {
            <button mat-icon-button (click)="drawer.toggle()">
              <mat-icon>menu</mat-icon>
            </button>
          }
          <span class="toolbar-title">Lost & Found - Cathedral of Praise Manila</span>
          <span class="toolbar-spacer"></span>

          <button mat-icon-button [matMenuTriggerFor]="userMenu">
            <mat-icon>account_circle</mat-icon>
          </button>

          <mat-menu #userMenu="matMenu">
            <div class="user-menu-header">
              <strong>{{ currentUser()?.fullName }}</strong>
              <span class="user-email">{{ currentUser()?.email }}</span>
            </div>
            <mat-divider></mat-divider>
            <button mat-menu-item (click)="logout()">
              <mat-icon>logout</mat-icon>
              <span>Logout</span>
            </button>
          </mat-menu>
        </mat-toolbar>

        <div class="content">
          <router-outlet></router-outlet>
        </div>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    .sidenav-container {
      height: 100vh;
    }

    .sidenav {
      width: 260px;
      background-color: #ffffff;
      border-right: 1px solid #e0e0e0;
    }

    .sidenav-header {
      padding: 24px 16px;
      background: linear-gradient(135deg, #001775 0%, #0170B9 100%);
      color: white;
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .sidenav-header .app-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
    }

    .sidenav-header h2 {
      margin: 0;
      font-size: 18px;
      font-weight: 500;
    }

    mat-nav-list {
      padding-top: 8px;
    }

    mat-nav-list a {
      margin: 4px 8px;
      border-radius: 8px;
      transition: background-color 0.2s;
    }

    mat-nav-list a:hover {
      background-color: rgba(0, 0, 0, 0.04);
    }

    mat-nav-list a.active {
      background-color: rgba(1, 112, 185, 0.12);
      color: #0170B9;
    }

    mat-nav-list a.active mat-icon {
      color: #0170B9;
    }

    .sidenav-footer {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      padding: 16px;
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 8px;
      margin-top: 8px;
      border-radius: 8px;
      background-color: rgba(0, 0, 0, 0.02);
    }

    .user-info mat-icon {
      font-size: 40px;
      width: 40px;
      height: 40px;
      color: rgba(0, 0, 0, 0.6);
    }

    .user-details {
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    .user-name {
      font-size: 14px;
      font-weight: 500;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .user-role {
      font-size: 12px;
      color: rgba(0, 0, 0, 0.6);
      text-transform: capitalize;
    }

    .toolbar {
      position: sticky;
      top: 0;
      z-index: 100;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    .toolbar-title {
      font-size: 18px;
      font-weight: 500;
    }

    .toolbar-spacer {
      flex: 1 1 auto;
    }

    .content {
      padding: 24px;
      max-width: 1400px;
      margin: 0 auto;
      background-color: #F5F5F5;
      min-height: calc(100vh - 64px);
    }

    .user-menu-header {
      display: flex;
      flex-direction: column;
      padding: 16px;
      background-color: #f5f5f5;
    }

    .user-menu-header strong {
      font-size: 14px;
      margin-bottom: 4px;
    }

    .user-email {
      font-size: 12px;
      color: rgba(0, 0, 0, 0.6);
    }

    @media (max-width: 768px) {
      .content {
        padding: 16px;
      }

      .toolbar-title {
        font-size: 16px;
      }
    }
  `],
})
export class LayoutComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  private breakpointObserver = inject(BreakpointObserver);

  currentUser = this.authService.currentUser;
  isMobile = signal(false);

  private navItems: NavItem[] = [
    { label: 'Dashboard', icon: 'dashboard', route: '/dashboard' },
    { label: 'Items', icon: 'inventory_2', route: '/items' },
    {
      label: 'Add Item',
      icon: 'add_circle',
      route: '/items/new',
      roles: [UserRole.ADMIN, UserRole.STAFF],
    },
    {
      label: 'Users',
      icon: 'people',
      route: '/users',
      roles: [UserRole.ADMIN],
    },
  ];

  visibleNavItems = computed(() => {
    const user = this.currentUser();
    if (!user) return [];

    return this.navItems.filter((item) => {
      if (!item.roles) return true;
      return item.roles.includes(user.role);
    });
  });

  constructor() {
    this.breakpointObserver
      .observe([Breakpoints.Handset])
      .pipe(takeUntilDestroyed())
      .subscribe((result) => {
        this.isMobile.set(result.matches);
      });
  }

  formatRole(role?: UserRole): string {
    if (!role) return '';
    return role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();
  }

  logout(): void {
    this.authService.logout();
  }
}
