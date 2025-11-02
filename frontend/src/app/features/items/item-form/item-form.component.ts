import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ItemsService } from '../../../core/services/items.service';
import { CampusService } from '../../../core/services/campus.service';
import { Campus } from '../../../core/models/campus.model';
import { CreateItemDto } from '../../../core/models/item.model';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { UtilitiesService } from '../../../shared/services/utilities.service';

interface ImagePreview {
  file: File;
  url: string;
}

@Component({
  selector: 'app-item-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    LoadingSpinnerComponent,
  ],
  template: `
    <div class="item-form-container">
      <div class="form-header">
        <button mat-button (click)="cancel()">
          <mat-icon>arrow_back</mat-icon>
          Cancel
        </button>
        <h1 class="page-title">{{ isEditMode() ? 'Edit Item' : 'Add New Item' }}</h1>
      </div>

      @if (isLoadingData()) {
        <app-loading-spinner message="Loading form data..."></app-loading-spinner>
      } @else {
        <form [formGroup]="itemForm" (ngSubmit)="onSubmit()">
          <div class="form-grid">
            <!-- Item Information Card -->
            <mat-card class="form-section">
              <mat-card-header>
                <mat-card-title>Item Information</mat-card-title>
              </mat-card-header>
              <mat-card-content>
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Item Name</mat-label>
                  <input
                    matInput
                    formControlName="name"
                    placeholder="e.g., Blue Backpack"
                    required
                  />
                  <mat-icon matPrefix>inventory_2</mat-icon>
                  @if (itemForm.get('name')?.hasError('required') && itemForm.get('name')?.touched) {
                    <mat-error>Item name is required</mat-error>
                  }
                </mat-form-field>

                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Description</mat-label>
                  <textarea
                    matInput
                    formControlName="description"
                    placeholder="Detailed description of the item"
                    rows="4"
                    required
                  ></textarea>
                  <mat-icon matPrefix>description</mat-icon>
                  @if (itemForm.get('description')?.hasError('required') && itemForm.get('description')?.touched) {
                    <mat-error>Description is required</mat-error>
                  }
                </mat-form-field>

                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Campus</mat-label>
                  <mat-select formControlName="campusId" required>
                    <mat-option value="">Select a campus</mat-option>
                    @for (campus of campuses(); track campus.id) {
                      <mat-option [value]="campus.id">{{ campus.name }}</mat-option>
                    }
                  </mat-select>
                  <mat-icon matPrefix>location_on</mat-icon>
                  @if (itemForm.get('campusId')?.hasError('required') && itemForm.get('campusId')?.touched) {
                    <mat-error>Campus is required</mat-error>
                  }
                </mat-form-field>

                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Date Found</mat-label>
                  <input
                    matInput
                    [matDatepicker]="picker"
                    formControlName="dateFound"
                    required
                  />
                  <mat-datepicker-toggle matSuffix [for]="picker"></mat-datepicker-toggle>
                  <mat-datepicker #picker></mat-datepicker>
                  <mat-icon matPrefix>event</mat-icon>
                  @if (itemForm.get('dateFound')?.hasError('required') && itemForm.get('dateFound')?.touched) {
                    <mat-error>Date found is required</mat-error>
                  }
                </mat-form-field>

                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Turnover Person</mat-label>
                  <input
                    matInput
                    formControlName="turnoverPersonName"
                    placeholder="Name of person who found the item"
                    required
                  />
                  <mat-icon matPrefix>person</mat-icon>
                  @if (itemForm.get('turnoverPersonName')?.hasError('required') && itemForm.get('turnoverPersonName')?.touched) {
                    <mat-error>Turnover person name is required</mat-error>
                  }
                </mat-form-field>

                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Remarks (Optional)</mat-label>
                  <textarea
                    matInput
                    formControlName="remarks"
                    placeholder="Any additional notes or remarks"
                    rows="3"
                  ></textarea>
                  <mat-icon matPrefix>note</mat-icon>
                </mat-form-field>

                <div class="deadline-info">
                  <mat-icon>info</mat-icon>
                  <p>
                    Deadline will be automatically set to 6 months from the date found.
                    @if (calculatedDeadline()) {
                      <strong>Calculated Deadline: {{ utils.formatDate(calculatedDeadline()!) }}</strong>
                    }
                  </p>
                </div>
              </mat-card-content>
            </mat-card>

            <!-- Image Upload Card -->
            <mat-card class="form-section">
              <mat-card-header>
                <mat-card-title>Item Images</mat-card-title>
                <mat-card-subtitle>Upload up to 10 images (max 5MB each)</mat-card-subtitle>
              </mat-card-header>
              <mat-card-content>
                <div class="upload-section">
                  <input
                    #fileInput
                    type="file"
                    accept="image/jpeg,image/jpg,image/png"
                    multiple
                    (change)="onFileSelect($event)"
                    style="display: none"
                  />

                  <input
                    #cameraInput
                    type="file"
                    accept="image/*"
                    capture="camera"
                    (change)="onFileSelect($event)"
                    style="display: none"
                  />

                  <div class="upload-buttons">
                    <button
                      mat-raised-button
                      type="button"
                      color="primary"
                      (click)="fileInput.click()"
                      [disabled]="imagePreviews().length >= 10"
                    >
                      <mat-icon>upload</mat-icon>
                      Upload from Gallery
                    </button>

                    <button
                      mat-raised-button
                      type="button"
                      color="accent"
                      (click)="cameraInput.click()"
                      [disabled]="imagePreviews().length >= 10"
                    >
                      <mat-icon>camera_alt</mat-icon>
                      Take Photo
                    </button>
                  </div>

                  @if (uploadError()) {
                    <div class="error-message">
                      <mat-icon>error</mat-icon>
                      <span>{{ uploadError() }}</span>
                    </div>
                  }

                  @if (imagePreviews().length > 0) {
                    <div class="image-previews">
                      @for (preview of imagePreviews(); track preview.url) {
                        <div class="preview-item">
                          <img [src]="preview.url" [alt]="preview.file.name" />
                          <button
                            mat-icon-button
                            type="button"
                            class="remove-button"
                            (click)="removeImage(preview)"
                          >
                            <mat-icon>close</mat-icon>
                          </button>
                          <div class="preview-info">
                            <span class="file-name">{{ preview.file.name }}</span>
                            <span class="file-size">{{ utils.formatFileSize(preview.file.size) }}</span>
                          </div>
                        </div>
                      }
                    </div>
                  } @else {
                    <div class="no-images">
                      <mat-icon>add_photo_alternate</mat-icon>
                      <p>No images uploaded yet</p>
                      <p class="hint">Images help identify items faster</p>
                    </div>
                  }
                </div>
              </mat-card-content>
            </mat-card>
          </div>

          <!-- Form Actions -->
          <div class="form-actions">
            <button mat-button type="button" (click)="cancel()">
              Cancel
            </button>
            <button
              mat-raised-button
              color="primary"
              type="submit"
              [disabled]="itemForm.invalid || isSubmitting()"
            >
              @if (isSubmitting()) {
                <mat-spinner diameter="20"></mat-spinner>
                <span>Saving...</span>
              } @else {
                <mat-icon>save</mat-icon>
                <span>{{ isEditMode() ? 'Update Item' : 'Create Item' }}</span>
              }
            </button>
          </div>
        </form>
      }
    </div>
  `,
  styles: [`
    .item-form-container {
      max-width: 1200px;
      margin: 0 auto;
    }

    .form-header {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 24px;
    }

    .page-title {
      font-size: 28px;
      font-weight: 500;
      margin: 0;
      color: rgba(0, 0, 0, 0.87);
    }

    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
      margin-bottom: 24px;
    }

    .form-section {
      height: fit-content;
    }

    .form-section mat-card-header {
      margin-bottom: 16px;
    }

    .full-width {
      width: 100%;
      margin-bottom: 16px;
    }

    .deadline-info {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 16px;
      background-color: #E3F2FD;
      border-radius: 8px;
      margin-top: 8px;
    }

    .deadline-info mat-icon {
      color: #2196F3;
      flex-shrink: 0;
    }

    .deadline-info p {
      margin: 0;
      font-size: 14px;
      color: rgba(0, 0, 0, 0.87);
      line-height: 1.5;
    }

    .deadline-info strong {
      display: block;
      margin-top: 8px;
      color: #1976D2;
    }

    .upload-section {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .upload-buttons {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }

    .upload-buttons button {
      flex: 1;
      min-width: 200px;
    }

    .error-message {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px;
      background-color: #ffebee;
      color: #c62828;
      border-radius: 4px;
      font-size: 14px;
    }

    .error-message mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    .image-previews {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
      gap: 16px;
      margin-top: 16px;
    }

    .preview-item {
      position: relative;
      border-radius: 8px;
      overflow: hidden;
      background-color: #f5f5f5;
      aspect-ratio: 1;
    }

    .preview-item img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .remove-button {
      position: absolute;
      top: 4px;
      right: 4px;
      background-color: rgba(244, 67, 54, 0.9);
      color: white;
      width: 32px;
      height: 32px;
    }

    .remove-button:hover {
      background-color: rgba(244, 67, 54, 1);
    }

    .remove-button mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    .preview-info {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      background: linear-gradient(to top, rgba(0, 0, 0, 0.7), transparent);
      padding: 8px;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .file-name {
      font-size: 11px;
      color: white;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .file-size {
      font-size: 10px;
      color: rgba(255, 255, 255, 0.7);
    }

    .no-images {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 40px 20px;
      border: 2px dashed rgba(0, 0, 0, 0.2);
      border-radius: 8px;
      color: rgba(0, 0, 0, 0.4);
    }

    .no-images mat-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      margin-bottom: 12px;
    }

    .no-images p {
      margin: 4px 0;
      font-size: 14px;
    }

    .no-images .hint {
      font-size: 12px;
    }

    .form-actions {
      display: flex;
      justify-content: flex-end;
      gap: 16px;
      padding: 24px;
      background-color: #f5f5f5;
      border-radius: 8px;
    }

    .form-actions button {
      min-width: 120px;
    }

    .form-actions button[type="submit"] {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }

    @media (max-width: 968px) {
      .form-grid {
        grid-template-columns: 1fr;
      }

      .form-header {
        flex-direction: column;
        align-items: flex-start;
      }

      .upload-buttons button {
        min-width: unset;
      }

      .image-previews {
        grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
      }
    }
  `],
})
export class ItemFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private itemsService = inject(ItemsService);
  private campusService = inject(CampusService);
  private snackBar = inject(MatSnackBar);
  protected utils = inject(UtilitiesService);

  isLoadingData = signal(false);
  isSubmitting = signal(false);
  isEditMode = signal(false);
  campuses = signal<Campus[]>([]);
  imagePreviews = signal<ImagePreview[]>([]);
  uploadError = signal<string | null>(null);
  calculatedDeadline = signal<Date | null>(null);

  itemForm: FormGroup = this.fb.group({
    name: ['', Validators.required],
    description: ['', Validators.required],
    campusId: ['', Validators.required],
    dateFound: [new Date(), Validators.required],
    turnoverPersonName: ['', Validators.required],
    remarks: [''],
  });

  private readonly MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
  private readonly MAX_IMAGES = 10;
  private readonly ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png'];

  ngOnInit(): void {
    this.loadCampuses();

    const id = this.route.snapshot.paramMap.get('id');
    if (id && id !== 'new') {
      this.isEditMode.set(true);
      this.loadItem(id);
    }

    // Watch dateFound changes to update calculated deadline
    this.itemForm.get('dateFound')?.valueChanges.subscribe((date) => {
      if (date) {
        this.updateCalculatedDeadline(date);
      }
    });

    // Initialize deadline for current date
    this.updateCalculatedDeadline(new Date());
  }

  loadCampuses(): void {
    this.campusService.getAll().subscribe({
      next: (campuses) => {
        this.campuses.set(campuses);
      },
      error: (error) => {
        console.error('Error loading campuses:', error);
        this.snackBar.open('Failed to load campuses', 'Close', { duration: 3000 });
      },
    });
  }

  loadItem(id: string): void {
    this.isLoadingData.set(true);

    this.itemsService.getById(id).subscribe({
      next: (item) => {
        this.itemForm.patchValue({
          name: item.name,
          description: item.description,
          campusId: item.campusId,
          dateFound: new Date(item.dateFound),
          turnoverPersonName: item.turnoverPersonName,
          remarks: item.remarks,
        });
        this.isLoadingData.set(false);
      },
      error: (error) => {
        console.error('Error loading item:', error);
        this.snackBar.open('Failed to load item', 'Close', { duration: 3000 });
        this.isLoadingData.set(false);
      },
    });
  }

  updateCalculatedDeadline(date: Date): void {
    const deadline = new Date(date);
    deadline.setMonth(deadline.getMonth() + 6);
    this.calculatedDeadline.set(deadline);
  }

  onFileSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    this.uploadError.set(null);
    const files = Array.from(input.files);

    // Check total count
    if (this.imagePreviews().length + files.length > this.MAX_IMAGES) {
      this.uploadError.set(`You can only upload a maximum of ${this.MAX_IMAGES} images`);
      return;
    }

    for (const file of files) {
      // Validate file type
      if (!this.ALLOWED_TYPES.includes(file.type)) {
        this.uploadError.set(`Invalid file type: ${file.name}. Only JPG and PNG are allowed.`);
        continue;
      }

      // Validate file size
      if (file.size > this.MAX_FILE_SIZE) {
        this.uploadError.set(
          `File too large: ${file.name}. Maximum size is ${this.utils.formatFileSize(this.MAX_FILE_SIZE)}.`
        );
        continue;
      }

      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        const preview: ImagePreview = {
          file: file,
          url: e.target?.result as string,
        };
        this.imagePreviews.update((previews) => [...previews, preview]);
      };
      reader.readAsDataURL(file);
    }

    // Reset input
    input.value = '';
  }

  removeImage(preview: ImagePreview): void {
    this.imagePreviews.update((previews) => previews.filter((p) => p !== preview));
    this.uploadError.set(null);
  }

  onSubmit(): void {
    if (this.itemForm.invalid) {
      this.itemForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);

    const formValue = this.itemForm.value;
    const itemDto: CreateItemDto = {
      name: formValue.name,
      description: formValue.description,
      campusId: formValue.campusId,
      dateFound: formValue.dateFound.toISOString(),
      turnoverPersonName: formValue.turnoverPersonName,
      dateDeadlineUnclaimed: this.calculatedDeadline()!.toISOString(),
      remarks: formValue.remarks || undefined,
    };

    const images = this.imagePreviews().map((p) => p.file);

    if (this.isEditMode()) {
      // For edit mode, we use update endpoint (no images in update)
      const id = this.route.snapshot.paramMap.get('id')!;
      this.itemsService.update(id, itemDto).subscribe({
        next: () => {
          this.isSubmitting.set(false);
          this.snackBar.open('Item updated successfully', 'Close', { duration: 3000 });
          this.router.navigate(['/items', id]);
        },
        error: (error) => {
          this.isSubmitting.set(false);
          console.error('Error updating item:', error);
          this.snackBar.open('Failed to update item', 'Close', { duration: 3000 });
        },
      });
    } else {
      this.itemsService.create(itemDto, images).subscribe({
        next: (item) => {
          this.isSubmitting.set(false);
          this.snackBar.open('Item created successfully', 'Close', { duration: 3000 });
          this.router.navigate(['/items', item.id]);
        },
        error: (error) => {
          this.isSubmitting.set(false);
          console.error('Error creating item:', error);
          this.snackBar.open('Failed to create item', 'Close', { duration: 3000 });
        },
      });
    }
  }

  cancel(): void {
    this.router.navigate(['/items']);
  }
}
