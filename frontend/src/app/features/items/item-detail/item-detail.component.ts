import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ItemsService } from '../../../core/services/items.service';
import { AuthService } from '../../../core/services/auth.service';
import { Item, ItemStatusName } from '../../../core/models/item.model';
import { UserRole } from '../../../core/models/user.model';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { ConfirmationDialogComponent } from '../../../shared/components/confirmation-dialog/confirmation-dialog.component';
import { ClaimDialogComponent } from '../claim-dialog/claim-dialog.component';
import { UtilitiesService } from '../../../shared/services/utilities.service';

@Component({
  selector: 'app-item-detail',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule,
    MatDialogModule,
    MatSnackBarModule,
    LoadingSpinnerComponent,
    StatusBadgeComponent,
  ],
  template: `
    <div class="item-detail-container">
      @if (isLoading()) {
        <app-loading-spinner message="Loading item details..."></app-loading-spinner>
      } @else if (item()) {
        <div class="detail-header">
          <button mat-button (click)="goBack()">
            <mat-icon>arrow_back</mat-icon>
            Back
          </button>
          <div class="header-actions">
            @if (item()!.status.statusName === ItemStatusName.ACTIVE) {
              <button mat-raised-button color="accent" (click)="openClaimDialog()">
                <mat-icon>done</mat-icon>
                Claim Item
              </button>
            }
            @if (canEdit()) {
              <button mat-raised-button color="primary" (click)="editItem()">
                <mat-icon>edit</mat-icon>
                Edit
              </button>
              <button mat-icon-button color="warn" (click)="deleteItem()">
                <mat-icon>delete</mat-icon>
              </button>
            }
          </div>
        </div>

        <div class="detail-content">
          <!-- Image Gallery -->
          <mat-card class="gallery-card">
            @if (item()!.images && item()!.images.length > 0) {
              <div class="main-image">
                <img
                  [src]="utils.getImageUrl(selectedImage())"
                  [alt]="item()!.name"
                  (click)="openLightbox()"
                />
              </div>
              @if (item()!.images.length > 1) {
                <div class="thumbnail-gallery">
                  @for (image of item()!.images; track image.id) {
                    <div
                      class="thumbnail"
                      [class.active]="selectedImage() === image.filePath"
                      (click)="selectImage(image.filePath)"
                    >
                      <img [src]="utils.getImageUrl(image.filePath)" [alt]="item()!.name" />
                    </div>
                  }
                </div>
              }
            } @else {
              <div class="no-image">
                <mat-icon>inventory_2</mat-icon>
                <p>No images available</p>
              </div>
            }
          </mat-card>

          <!-- Item Information -->
          <div class="info-cards">
            <mat-card class="info-card">
              <mat-card-header>
                <mat-card-title>Item Information</mat-card-title>
              </mat-card-header>
              <mat-card-content>
                <div class="info-grid">
                  <div class="info-row">
                    <span class="label">Name</span>
                    <span class="value">{{ item()!.name }}</span>
                  </div>
                  <div class="info-row">
                    <span class="label">Description</span>
                    <span class="value">{{ item()!.description }}</span>
                  </div>
                  <div class="info-row">
                    <span class="label">Campus</span>
                    <span class="value">{{ item()!.campus.name }}</span>
                  </div>
                  <div class="info-row">
                    <span class="label">Date Found</span>
                    <span class="value">{{ utils.formatDate(item()!.dateFound) }}</span>
                  </div>
                  <div class="info-row">
                    <span class="label">Turnover Person</span>
                    <span class="value">{{ item()!.turnoverPersonName }}</span>
                  </div>
                  <div class="info-row">
                    <span class="label">Status</span>
                    <span class="value">
                      <app-status-badge [status]="item()!.status.statusName"></app-status-badge>
                    </span>
                  </div>
                  <div class="info-row">
                    <span class="label">Deadline</span>
                    <span class="value">
                      {{ utils.formatDate(item()!.dateDeadlineUnclaimed) }}
                      @if (utils.isExpiringSoon(item()!.dateDeadlineUnclaimed) && item()!.status.statusName === ItemStatusName.ACTIVE) {
                        <mat-icon class="warning-icon">warning</mat-icon>
                      }
                    </span>
                  </div>
                  @if (item()!.remarks) {
                    <div class="info-row">
                      <span class="label">Remarks</span>
                      <span class="value">{{ item()!.remarks }}</span>
                    </div>
                  }
                </div>
              </mat-card-content>
            </mat-card>

            @if (item()!.status.statusName === ItemStatusName.CLAIMED) {
              <mat-card class="info-card claimed-card">
                <mat-card-header>
                  <mat-card-title>Claim Information</mat-card-title>
                </mat-card-header>
                <mat-card-content>
                  <div class="info-grid">
                    <div class="info-row">
                      <span class="label">Claimant Name</span>
                      <span class="value">{{ item()!.claimedByName }}</span>
                    </div>
                    <div class="info-row">
                      <span class="label">Claimant Contact</span>
                      <span class="value">{{ item()!.claimedByContact }}</span>
                    </div>
                    <div class="info-row">
                      <span class="label">Claim Date</span>
                      <span class="value">{{ utils.formatDate(item()!.claimDate!) }}</span>
                    </div>
                  </div>
                </mat-card-content>
              </mat-card>
            }

            <mat-card class="info-card">
              <mat-card-header>
                <mat-card-title>Audit Trail</mat-card-title>
              </mat-card-header>
              <mat-card-content>
                <div class="info-grid">
                  <div class="info-row">
                    <span class="label">Created By</span>
                    <span class="value">{{ item()!.createdBy.fullName }}</span>
                  </div>
                  <div class="info-row">
                    <span class="label">Created At</span>
                    <span class="value">{{ utils.formatDateTime(item()!.createdAt) }}</span>
                  </div>
                  @if (item()!.updatedBy) {
                    <div class="info-row">
                      <span class="label">Last Updated By</span>
                      <span class="value">{{ item()!.updatedBy?.fullName }}</span>
                    </div>
                    <div class="info-row">
                      <span class="label">Last Updated At</span>
                      <span class="value">{{ utils.formatDateTime(item()!.updatedAt) }}</span>
                    </div>
                  }
                </div>
              </mat-card-content>
            </mat-card>
          </div>
        </div>

        <!-- Lightbox -->
        @if (showLightbox()) {
          <div class="lightbox" (click)="closeLightbox()">
            <button mat-icon-button class="close-button" (click)="closeLightbox()">
              <mat-icon>close</mat-icon>
            </button>
            <img [src]="utils.getImageUrl(selectedImage())" [alt]="item()!.name" />
          </div>
        }
      } @else {
        <mat-card class="error-card">
          <mat-icon>error</mat-icon>
          <h3>Item not found</h3>
          <p>The requested item could not be found.</p>
          <button mat-raised-button color="primary" (click)="goBack()">
            Go Back
          </button>
        </mat-card>
      }
    </div>
  `,
  styles: [`
    .item-detail-container {
      max-width: 1400px;
      margin: 0 auto;
    }

    .detail-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }

    .header-actions {
      display: flex;
      gap: 12px;
      align-items: center;
    }

    .detail-content {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
    }

    .gallery-card {
      height: fit-content;
    }

    .main-image {
      width: 100%;
      aspect-ratio: 4/3;
      background-color: #f5f5f5;
      border-radius: 8px;
      overflow: hidden;
      cursor: zoom-in;
    }

    .main-image img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }

    .thumbnail-gallery {
      display: flex;
      gap: 8px;
      margin-top: 16px;
      overflow-x: auto;
      padding: 4px;
    }

    .thumbnail {
      width: 80px;
      height: 80px;
      border-radius: 6px;
      overflow: hidden;
      cursor: pointer;
      flex-shrink: 0;
      border: 2px solid transparent;
      transition: border-color 0.2s;
    }

    .thumbnail:hover {
      border-color: rgba(103, 126, 234, 0.5);
    }

    .thumbnail.active {
      border-color: #667eea;
    }

    .thumbnail img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .no-image {
      width: 100%;
      aspect-ratio: 4/3;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background-color: #f5f5f5;
      border-radius: 8px;
      color: rgba(0, 0, 0, 0.4);
    }

    .no-image mat-icon {
      font-size: 80px;
      width: 80px;
      height: 80px;
      margin-bottom: 16px;
    }

    .no-image p {
      margin: 0;
      font-size: 14px;
    }

    .info-cards {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .info-card mat-card-header {
      margin-bottom: 16px;
    }

    .info-card mat-card-title {
      font-size: 18px;
      font-weight: 500;
    }

    .claimed-card {
      background-color: #e8f5e9;
    }

    .info-grid {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .info-row {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .info-row .label {
      font-size: 12px;
      font-weight: 500;
      color: rgba(0, 0, 0, 0.6);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .info-row .value {
      font-size: 16px;
      color: rgba(0, 0, 0, 0.87);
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

    .lightbox {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: rgba(0, 0, 0, 0.9);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      cursor: zoom-out;
    }

    .lightbox img {
      max-width: 90%;
      max-height: 90%;
      object-fit: contain;
    }

    .close-button {
      position: absolute;
      top: 20px;
      right: 20px;
      background-color: rgba(255, 255, 255, 0.1);
      color: white;
    }

    .close-button:hover {
      background-color: rgba(255, 255, 255, 0.2);
    }

    .error-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px 20px;
      text-align: center;
    }

    .error-card mat-icon {
      font-size: 80px;
      width: 80px;
      height: 80px;
      color: #F44336;
      margin-bottom: 16px;
    }

    .error-card h3 {
      font-size: 20px;
      font-weight: 500;
      margin: 0 0 8px 0;
    }

    .error-card p {
      font-size: 14px;
      margin: 0 0 24px 0;
      color: rgba(0, 0, 0, 0.6);
    }

    @media (max-width: 968px) {
      .detail-content {
        grid-template-columns: 1fr;
      }

      .detail-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 16px;
      }

      .header-actions {
        width: 100%;
        justify-content: flex-end;
      }
    }
  `],
})
export class ItemDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private itemsService = inject(ItemsService);
  private authService = inject(AuthService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);
  protected utils = inject(UtilitiesService);

  isLoading = signal(false);
  item = signal<Item | null>(null);
  selectedImage = signal<string>('');
  showLightbox = signal(false);

  ItemStatusName = ItemStatusName;

  canEdit = computed(() => {
    return this.authService.hasRole([UserRole.ADMIN, UserRole.STAFF]);
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadItem(id);
    }

    // Check if claim action is requested
    this.route.queryParams
      .pipe(takeUntilDestroyed())
      .subscribe((params) => {
        if (params['action'] === 'claim' && this.item()) {
          this.openClaimDialog();
        }
      });
  }

  loadItem(id: string): void {
    this.isLoading.set(true);

    this.itemsService.getById(id).subscribe({
      next: (item) => {
        this.item.set(item);
        if (item.images && item.images.length > 0) {
          this.selectedImage.set(item.images[0].filePath);
        }
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading item:', error);
        this.item.set(null);
        this.isLoading.set(false);
        this.snackBar.open('Failed to load item', 'Close', { duration: 3000 });
      },
    });
  }

  selectImage(imagePath: string): void {
    this.selectedImage.set(imagePath);
  }

  openLightbox(): void {
    this.showLightbox.set(true);
  }

  closeLightbox(): void {
    this.showLightbox.set(false);
  }

  openClaimDialog(): void {
    const dialogRef = this.dialog.open(ClaimDialogComponent, {
      width: '600px',
      data: { item: this.item() },
    });

    dialogRef.afterClosed().subscribe((claimData) => {
      if (claimData) {
        this.itemsService.claim(this.item()!.id, claimData).subscribe({
          next: (updatedItem) => {
            this.item.set(updatedItem);
            this.snackBar.open('Item claimed successfully', 'Close', { duration: 3000 });
          },
          error: (error) => {
            console.error('Error claiming item:', error);
            this.snackBar.open('Failed to claim item', 'Close', { duration: 3000 });
          },
        });
      }
    });
  }

  editItem(): void {
    this.router.navigate(['/items', this.item()!.id, 'edit']);
  }

  deleteItem(): void {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      data: {
        title: 'Delete Item',
        message: `Are you sure you want to delete "${this.item()!.name}"? This action cannot be undone.`,
        confirmText: 'Delete',
        cancelText: 'Cancel',
        type: 'danger',
      },
    });

    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.itemsService.delete(this.item()!.id).subscribe({
          next: () => {
            this.snackBar.open('Item deleted successfully', 'Close', { duration: 3000 });
            this.goBack();
          },
          error: (error) => {
            console.error('Error deleting item:', error);
            this.snackBar.open('Failed to delete item', 'Close', { duration: 3000 });
          },
        });
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/items']);
  }
}
