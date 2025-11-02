import { Component, OnInit, inject, signal, computed, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ItemsService } from '../../../core/services/items.service';
import { CampusService } from '../../../core/services/campus.service';
import { AuthService } from '../../../core/services/auth.service';
import { Item, ItemStatusName } from '../../../core/models/item.model';
import { Campus } from '../../../core/models/campus.model';
import { UserRole } from '../../../core/models/user.model';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { UtilitiesService } from '../../../shared/services/utilities.service';

@Component({
  selector: 'app-items-list',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatTooltipModule,
    LoadingSpinnerComponent,
    StatusBadgeComponent,
  ],
  template: `
    <div class="items-list-container">
      <div class="page-header">
        <h1 class="page-title">Items</h1>
        @if (canCreateItem()) {
          <button mat-raised-button color="primary" (click)="addItem()">
            <mat-icon>add</mat-icon>
            Add Item
          </button>
        }
      </div>

      @if (isLoading()) {
        <app-loading-spinner message="Loading items..."></app-loading-spinner>
      } @else {
        <mat-card class="filters-card">
          <mat-card-content>
            <div class="filters-row">
              <mat-form-field appearance="outline" class="search-field">
                <mat-label>Search</mat-label>
                <input
                  matInput
                  [formControl]="searchControl"
                  placeholder="Search by name or description"
                />
                <mat-icon matPrefix>search</mat-icon>
              </mat-form-field>

              <mat-form-field appearance="outline" class="filter-field">
                <mat-label>Campus</mat-label>
                <mat-select [formControl]="campusControl">
                  <mat-option [value]="''">All Campuses</mat-option>
                  @for (campus of campuses(); track campus.id) {
                    <mat-option [value]="campus.id">{{ campus.name }}</mat-option>
                  }
                </mat-select>
              </mat-form-field>

              <mat-form-field appearance="outline" class="filter-field">
                <mat-label>Status</mat-label>
                <mat-select [formControl]="statusControl">
                  <mat-option [value]="''">All Statuses</mat-option>
                  <mat-option [value]="ItemStatusName.ACTIVE">Active</mat-option>
                  <mat-option [value]="ItemStatusName.CLAIMED">Claimed</mat-option>
                  <mat-option [value]="ItemStatusName.UNCLAIMED">Unclaimed</mat-option>
                  <mat-option [value]="ItemStatusName.DONATED">Donated</mat-option>
                </mat-select>
              </mat-form-field>

              @if (hasActiveFilters()) {
                <button mat-button color="warn" (click)="clearFilters()">
                  <mat-icon>clear</mat-icon>
                  Clear Filters
                </button>
              }
            </div>
          </mat-card-content>
        </mat-card>

        @if (filteredItems().length === 0) {
          <mat-card class="empty-state">
            <mat-icon>inventory_2</mat-icon>
            <h3>No items found</h3>
            <p>Try adjusting your filters or add a new item.</p>
            @if (canCreateItem()) {
              <button mat-raised-button color="primary" (click)="addItem()">
                <mat-icon>add</mat-icon>
                Add Item
              </button>
            }
          </mat-card>
        } @else {
          <mat-card class="table-card">
            <table mat-table [dataSource]="dataSource" matSort class="items-table">
              <!-- Image Column -->
              <ng-container matColumnDef="image">
                <th mat-header-cell *matHeaderCellDef>Image</th>
                <td mat-cell *matCellDef="let item">
                  <div class="item-image">
                    @if (item.images && item.images.length > 0) {
                      <img [src]="utils.getImageUrl(item.images[0].filePath)" [alt]="item.name" />
                    } @else {
                      <mat-icon>inventory_2</mat-icon>
                    }
                  </div>
                </td>
              </ng-container>

              <!-- Name Column -->
              <ng-container matColumnDef="name">
                <th mat-header-cell *matHeaderCellDef mat-sort-header>Name</th>
                <td mat-cell *matCellDef="let item">
                  <div class="item-name">
                    <strong>{{ item.name }}</strong>
                    <span class="item-description">{{ utils.truncateText(item.description, 50) }}</span>
                  </div>
                </td>
              </ng-container>

              <!-- Campus Column -->
              <ng-container matColumnDef="campus">
                <th mat-header-cell *matHeaderCellDef mat-sort-header>Campus</th>
                <td mat-cell *matCellDef="let item">{{ item.campus.name }}</td>
              </ng-container>

              <!-- Date Found Column -->
              <ng-container matColumnDef="dateFound">
                <th mat-header-cell *matHeaderCellDef mat-sort-header>Date Found</th>
                <td mat-cell *matCellDef="let item">{{ utils.formatDate(item.dateFound) }}</td>
              </ng-container>

              <!-- Status Column -->
              <ng-container matColumnDef="status">
                <th mat-header-cell *matHeaderCellDef mat-sort-header>Status</th>
                <td mat-cell *matCellDef="let item">
                  <app-status-badge [status]="item.status.statusName"></app-status-badge>
                </td>
              </ng-container>

              <!-- Deadline Column -->
              <ng-container matColumnDef="deadline">
                <th mat-header-cell *matHeaderCellDef mat-sort-header>Deadline</th>
                <td mat-cell *matCellDef="let item">
                  <div class="deadline-cell">
                    {{ utils.formatDate(item.dateDeadlineUnclaimed) }}
                    @if (utils.isExpiringSoon(item.dateDeadlineUnclaimed) && item.status.statusName === ItemStatusName.ACTIVE) {
                      <mat-icon class="warning-icon" matTooltip="Expiring soon!">warning</mat-icon>
                    }
                  </div>
                </td>
              </ng-container>

              <!-- Actions Column -->
              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef>Actions</th>
                <td mat-cell *matCellDef="let item">
                  <div class="action-buttons">
                    <button
                      mat-icon-button
                      color="primary"
                      (click)="viewItem(item.id)"
                      matTooltip="View Details"
                    >
                      <mat-icon>visibility</mat-icon>
                    </button>
                    @if (item.status.statusName === ItemStatusName.ACTIVE) {
                      <button
                        mat-icon-button
                        color="accent"
                        (click)="claimItem(item.id)"
                        matTooltip="Claim Item"
                      >
                        <mat-icon>done</mat-icon>
                      </button>
                    }
                    @if (canEditItem()) {
                      <button
                        mat-icon-button
                        (click)="editItem(item.id)"
                        matTooltip="Edit Item"
                      >
                        <mat-icon>edit</mat-icon>
                      </button>
                    }
                  </div>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr
                mat-row
                *matRowDef="let row; columns: displayedColumns"
                class="item-row"
              ></tr>
            </table>

            <mat-paginator
              [pageSizeOptions]="[10, 25, 50, 100]"
              [pageSize]="25"
              showFirstLastButtons
            ></mat-paginator>
          </mat-card>
        }
      }
    </div>
  `,
  styles: [`
    .items-list-container {
      max-width: 1400px;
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

    .filters-card {
      margin-bottom: 24px;
    }

    .filters-row {
      display: flex;
      gap: 16px;
      align-items: center;
      flex-wrap: wrap;
    }

    .search-field {
      flex: 1;
      min-width: 300px;
    }

    .filter-field {
      min-width: 180px;
    }

    .table-card {
      overflow: hidden;
    }

    .items-table {
      width: 100%;
    }

    .item-image {
      width: 48px;
      height: 48px;
      border-radius: 6px;
      overflow: hidden;
      background-color: #f5f5f5;
      display: flex;
      align-items: center;
      justify-content: center;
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

    .item-name {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .item-name strong {
      font-size: 14px;
      font-weight: 500;
    }

    .item-description {
      font-size: 12px;
      color: rgba(0, 0, 0, 0.6);
    }

    .deadline-cell {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .warning-icon {
      color: #FF9800;
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    .action-buttons {
      display: flex;
      gap: 4px;
    }

    .item-row {
      cursor: pointer;
      transition: background-color 0.2s;
    }

    .item-row:hover {
      background-color: rgba(0, 0, 0, 0.02);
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

      .filters-row {
        flex-direction: column;
        align-items: stretch;
      }

      .search-field,
      .filter-field {
        width: 100%;
        min-width: unset;
      }

      .items-table {
        font-size: 12px;
      }
    }
  `],
})
export class ItemsListComponent implements OnInit {
  private itemsService = inject(ItemsService);
  private campusService = inject(CampusService);
  private authService = inject(AuthService);
  private router = inject(Router);
  protected utils = inject(UtilitiesService);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  isLoading = signal(false);
  items = signal<Item[]>([]);
  campuses = signal<Campus[]>([]);

  searchControl = new FormControl('');
  campusControl = new FormControl('');
  statusControl = new FormControl('');

  dataSource = new MatTableDataSource<Item>();
  displayedColumns = ['image', 'name', 'campus', 'dateFound', 'status', 'deadline', 'actions'];

  ItemStatusName = ItemStatusName;

  filteredItems = computed(() => {
    let result = this.items();

    const search = this.searchControl.value?.toLowerCase() || '';
    const campus = this.campusControl.value || '';
    const status = this.statusControl.value || '';

    if (search) {
      result = result.filter(
        (item) =>
          item.name.toLowerCase().includes(search) ||
          item.description.toLowerCase().includes(search)
      );
    }

    if (campus) {
      result = result.filter((item) => item.campusId === campus);
    }

    if (status) {
      result = result.filter((item) => item.status.statusName === status);
    }

    return result;
  });

  hasActiveFilters = computed(() => {
    return !!(this.searchControl.value || this.campusControl.value || this.statusControl.value);
  });

  canCreateItem = computed(() => {
    return this.authService.hasRole([UserRole.ADMIN, UserRole.STAFF]);
  });

  canEditItem = computed(() => {
    return this.authService.hasRole([UserRole.ADMIN, UserRole.STAFF]);
  });

  ngOnInit(): void {
    this.loadData();
    this.setupFilters();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  loadData(): void {
    this.isLoading.set(true);

    Promise.all([
      this.itemsService.getAll().toPromise(),
      this.campusService.getAll().toPromise(),
    ]).then(([items, campuses]) => {
      this.items.set(items || []);
      this.campuses.set(campuses || []);
      this.updateDataSource();
      this.isLoading.set(false);
    }).catch((error) => {
      console.error('Error loading data:', error);
      this.isLoading.set(false);
    });
  }

  setupFilters(): void {
    this.searchControl.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.updateDataSource());
    this.campusControl.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.updateDataSource());
    this.statusControl.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.updateDataSource());
  }

  updateDataSource(): void {
    this.dataSource.data = this.filteredItems();
  }

  clearFilters(): void {
    this.searchControl.setValue('');
    this.campusControl.setValue('');
    this.statusControl.setValue('');
  }

  viewItem(id: string): void {
    this.router.navigate(['/items', id]);
  }

  claimItem(id: string): void {
    this.router.navigate(['/items', id], { queryParams: { action: 'claim' } });
  }

  editItem(id: string): void {
    this.router.navigate(['/items', id, 'edit']);
  }

  addItem(): void {
    this.router.navigate(['/items', 'new']);
  }
}
