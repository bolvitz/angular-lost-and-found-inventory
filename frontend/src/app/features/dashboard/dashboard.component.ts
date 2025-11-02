import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { ItemsService } from '../../core/services/items.service';
import { Item, ItemStatusName } from '../../core/models/item.model';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { UtilitiesService } from '../../shared/services/utilities.service';

interface DashboardStats {
  total: number;
  active: number;
  claimed: number;
  unclaimed: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatTableModule,
    MatChipsModule,
    LoadingSpinnerComponent,
    StatusBadgeComponent,
  ],
  template: `
    <div class="dashboard-container">
      <h1 class="page-title">Dashboard</h1>

      @if (isLoading()) {
        <app-loading-spinner message="Loading dashboard data..."></app-loading-spinner>
      } @else {
        <!-- Statistics Cards -->
        <div class="stats-grid">
          <mat-card class="stat-card stat-total">
            <mat-card-content>
              <div class="stat-icon">
                <mat-icon>inventory_2</mat-icon>
              </div>
              <div class="stat-info">
                <h2>{{ stats().total }}</h2>
                <p>Total Items</p>
              </div>
            </mat-card-content>
          </mat-card>

          <mat-card class="stat-card stat-active">
            <mat-card-content>
              <div class="stat-icon">
                <mat-icon>check_circle</mat-icon>
              </div>
              <div class="stat-info">
                <h2>{{ stats().active }}</h2>
                <p>Active Items</p>
              </div>
            </mat-card-content>
          </mat-card>

          <mat-card class="stat-card stat-claimed">
            <mat-card-content>
              <div class="stat-icon">
                <mat-icon>done_all</mat-icon>
              </div>
              <div class="stat-info">
                <h2>{{ stats().claimed }}</h2>
                <p>Claimed Items</p>
              </div>
            </mat-card-content>
          </mat-card>

          <mat-card class="stat-card stat-unclaimed">
            <mat-card-content>
              <div class="stat-icon">
                <mat-icon>schedule</mat-icon>
              </div>
              <div class="stat-info">
                <h2>{{ stats().unclaimed }}</h2>
                <p>Unclaimed Items</p>
              </div>
            </mat-card-content>
          </mat-card>
        </div>

        <!-- Recent Items -->
        <div class="sections-grid">
          <mat-card class="section-card">
            <mat-card-header>
              <mat-card-title>
                <mat-icon>schedule</mat-icon>
                Recent Items
              </mat-card-title>
            </mat-card-header>
            <mat-card-content>
              @if (recentItems().length === 0) {
                <div class="empty-state">
                  <mat-icon>inbox</mat-icon>
                  <p>No recent items</p>
                </div>
              } @else {
                <div class="items-list">
                  @for (item of recentItems(); track item.id) {
                    <div class="item-row" (click)="viewItem(item.id)">
                      <div class="item-image">
                        @if (item.images && item.images.length > 0) {
                          <img [src]="utils.getImageUrl(item.images[0].filePath)" [alt]="item.name" />
                        } @else {
                          <mat-icon>inventory_2</mat-icon>
                        }
                      </div>
                      <div class="item-info">
                        <h4>{{ item.name }}</h4>
                        <p>{{ item.campus.name }} • {{ utils.formatDate(item.dateFound) }}</p>
                      </div>
                      <app-status-badge [status]="item.status.statusName"></app-status-badge>
                    </div>
                  }
                </div>
              }
            </mat-card-content>
            <mat-card-actions>
              <button mat-button color="primary" (click)="viewAllItems()">
                View All Items
                <mat-icon>arrow_forward</mat-icon>
              </button>
            </mat-card-actions>
          </mat-card>

          <!-- Expiring Soon -->
          <mat-card class="section-card">
            <mat-card-header>
              <mat-card-title>
                <mat-icon>warning</mat-icon>
                Expiring Soon
              </mat-card-title>
            </mat-card-header>
            <mat-card-content>
              @if (expiringSoon().length === 0) {
                <div class="empty-state">
                  <mat-icon>check_circle</mat-icon>
                  <p>No items expiring soon</p>
                </div>
              } @else {
                <div class="items-list">
                  @for (item of expiringSoon(); track item.id) {
                    <div class="item-row" (click)="viewItem(item.id)">
                      <div class="item-image">
                        @if (item.images && item.images.length > 0) {
                          <img [src]="utils.getImageUrl(item.images[0].filePath)" [alt]="item.name" />
                        } @else {
                          <mat-icon>inventory_2</mat-icon>
                        }
                      </div>
                      <div class="item-info">
                        <h4>{{ item.name }}</h4>
                        <p>Expires: {{ utils.formatDate(item.dateDeadlineUnclaimed) }}</p>
                      </div>
                      <mat-chip class="days-left-chip">
                        {{ utils.getDaysLeft(item.dateDeadlineUnclaimed) }} days
                      </mat-chip>
                    </div>
                  }
                </div>
              }
            </mat-card-content>
          </mat-card>
        </div>
      }
    </div>
  `,
  styles: [`
    .dashboard-container {
      max-width: 1400px;
      margin: 0 auto;
    }

    .page-title {
      font-size: 28px;
      font-weight: 500;
      margin-bottom: 24px;
      color: rgba(0, 0, 0, 0.87);
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
      margin-bottom: 32px;
    }

    .stat-card {
      cursor: default;
    }

    .stat-card mat-card-content {
      display: flex;
      align-items: center;
      gap: 20px;
      padding: 20px;
    }

    .stat-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 60px;
      height: 60px;
      border-radius: 12px;
    }

    .stat-icon mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
      color: white;
    }

    .stat-total .stat-icon {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    .stat-active .stat-icon {
      background: linear-gradient(135deg, #2196F3 0%, #1976D2 100%);
    }

    .stat-claimed .stat-icon {
      background: linear-gradient(135deg, #4CAF50 0%, #388E3C 100%);
    }

    .stat-unclaimed .stat-icon {
      background: linear-gradient(135deg, #FF9800 0%, #F57C00 100%);
    }

    .stat-info h2 {
      font-size: 36px;
      font-weight: 600;
      margin: 0 0 4px 0;
      color: rgba(0, 0, 0, 0.87);
    }

    .stat-info p {
      font-size: 14px;
      margin: 0;
      color: rgba(0, 0, 0, 0.6);
    }

    .sections-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(450px, 1fr));
      gap: 24px;
    }

    .section-card {
      height: fit-content;
    }

    .section-card mat-card-header {
      padding: 20px 20px 0 20px;
    }

    .section-card mat-card-title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 18px;
      font-weight: 500;
    }

    .section-card mat-card-content {
      padding: 16px 20px;
      min-height: 200px;
    }

    .section-card mat-card-actions {
      padding: 0 20px 20px 20px;
      margin: 0;
    }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 40px 20px;
      color: rgba(0, 0, 0, 0.4);
    }

    .empty-state mat-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      margin-bottom: 16px;
    }

    .empty-state p {
      font-size: 14px;
      margin: 0;
    }

    .items-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .item-row {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 12px;
      border-radius: 8px;
      background-color: #f5f5f5;
      cursor: pointer;
      transition: background-color 0.2s;
    }

    .item-row:hover {
      background-color: #e0e0e0;
    }

    .item-image {
      width: 48px;
      height: 48px;
      border-radius: 6px;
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
      color: rgba(0, 0, 0, 0.4);
      font-size: 32px;
      width: 32px;
      height: 32px;
    }

    .item-info {
      flex: 1;
      min-width: 0;
    }

    .item-info h4 {
      margin: 0 0 4px 0;
      font-size: 14px;
      font-weight: 500;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .item-info p {
      margin: 0;
      font-size: 12px;
      color: rgba(0, 0, 0, 0.6);
    }

    .days-left-chip {
      background-color: #FF9800 !important;
      color: white !important;
      font-size: 12px;
      font-weight: 500;
      min-height: 24px;
    }

    @media (max-width: 768px) {
      .stats-grid {
        grid-template-columns: 1fr;
      }

      .sections-grid {
        grid-template-columns: 1fr;
      }

      .page-title {
        font-size: 24px;
      }
    }
  `],
})
export class DashboardComponent implements OnInit {
  private itemsService = inject(ItemsService);
  private router = inject(Router);
  protected utils = inject(UtilitiesService);

  isLoading = signal(false);
  items = signal<Item[]>([]);

  stats = computed<DashboardStats>(() => {
    const allItems = this.items();
    return {
      total: allItems.length,
      active: allItems.filter((i) => i.status.statusName === ItemStatusName.ACTIVE).length,
      claimed: allItems.filter((i) => i.status.statusName === ItemStatusName.CLAIMED).length,
      unclaimed: allItems.filter((i) => i.status.statusName === ItemStatusName.UNCLAIMED).length,
    };
  });

  recentItems = computed(() => {
    return this.items()
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  });

  expiringSoon = computed(() => {
    return this.items()
      .filter((item) => {
        return (
          item.status.statusName === ItemStatusName.ACTIVE &&
          this.utils.isExpiringSoon(item.dateDeadlineUnclaimed)
        );
      })
      .sort((a, b) => new Date(a.dateDeadlineUnclaimed).getTime() - new Date(b.dateDeadlineUnclaimed).getTime())
      .slice(0, 5);
  });

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.isLoading.set(true);

    this.itemsService.getAll().subscribe({
      next: (items) => {
        this.items.set(items);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading dashboard data:', error);
        this.isLoading.set(false);
      },
    });
  }

  viewItem(id: string): void {
    this.router.navigate(['/items', id]);
  }

  viewAllItems(): void {
    this.router.navigate(['/items']);
  }
}
