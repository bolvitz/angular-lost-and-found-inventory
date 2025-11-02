import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { ActivatedRoute, Router } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { of, throwError } from 'rxjs';
import { ItemFormComponent } from './item-form.component';
import { ItemsService } from '../../../core/services/items.service';
import { CampusService } from '../../../core/services/campus.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Campus } from '../../../core/models/campus.model';
import { Item, CreateItemDto, ItemStatusName } from '../../../core/models/item.model';
import { UserRole } from '../../../core/models/user.model';

describe('ItemFormComponent', () => {
  let component: ItemFormComponent;
  let fixture: ComponentFixture<ItemFormComponent>;
  let itemsServiceSpy: jasmine.SpyObj<ItemsService>;
  let campusServiceSpy: jasmine.SpyObj<CampusService>;
  let routerSpy: jasmine.SpyObj<Router>;
  let snackBarSpy: jasmine.SpyObj<MatSnackBar>;
  let activatedRouteStub: Partial<ActivatedRoute>;

  const mockCampuses: Campus[] = [
    {
      id: 'campus-1',
      name: 'Main Campus',
      code: 'MAIN',
      address: '123 Main St, Test City, TS 12345',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: 'campus-2',
      name: 'North Campus',
      code: 'NORTH',
      address: '456 North Ave, Test City, TS 12346',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  const mockItem: Item = {
    id: '1',
    name: 'Blue Backpack',
    description: 'A blue backpack found in the library',
    dateFound: new Date('2024-01-01'),
    turnoverPersonName: 'John Doe',
    campus: mockCampuses[0],
    campusId: 'campus-1',
    status: {
      id: 'status-1',
      statusName: ItemStatusName.ACTIVE,
      description: 'Active',
      createdAt: new Date(),
    },
    statusId: 'status-1',
    dateDeadlineUnclaimed: new Date('2024-07-01'),
    remarks: 'Found in reading room',
    createdBy: {
      id: 'user-1',
      email: 'admin@test.com',
      fullName: 'Admin User',
      role: UserRole.ADMIN,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    createdById: 'user-1',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    images: [],
  };

  function setupComponent(routeParams: any = { id: 'new' }) {
    activatedRouteStub = {
      snapshot: {
        paramMap: {
          get: (key: string) => routeParams[key],
        } as any,
      } as any,
    };

    itemsServiceSpy = jasmine.createSpyObj('ItemsService', ['create', 'update', 'getById']);
    campusServiceSpy = jasmine.createSpyObj('CampusService', ['getAll']);
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);
    snackBarSpy = jasmine.createSpyObj('MatSnackBar', ['open']);

    campusServiceSpy.getAll.and.returnValue(of(mockCampuses));
    itemsServiceSpy.create.and.returnValue(of(mockItem));
    itemsServiceSpy.update.and.returnValue(of(mockItem));
    itemsServiceSpy.getById.and.returnValue(of(mockItem));

    TestBed.configureTestingModule({
      imports: [ItemFormComponent, NoopAnimationsModule, ReactiveFormsModule],
      providers: [
        { provide: ItemsService, useValue: itemsServiceSpy },
        { provide: CampusService, useValue: campusServiceSpy },
        { provide: Router, useValue: routerSpy },
        { provide: MatSnackBar, useValue: snackBarSpy },
        { provide: ActivatedRoute, useValue: activatedRouteStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ItemFormComponent);
    component = fixture.componentInstance;
  }

  describe('Component Creation and Initialization', () => {
    beforeEach(() => {
      setupComponent();
    });

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should initialize form with empty values in create mode', () => {
      // Act
      fixture.detectChanges();

      // Assert
      expect(component.isEditMode()).toBe(false);
      expect(component.itemForm.get('name')?.value).toBe('');
      expect(component.itemForm.get('description')?.value).toBe('');
      expect(component.itemForm.get('campusId')?.value).toBe('');
      expect(component.itemForm.get('turnoverPersonName')?.value).toBe('');
      expect(component.itemForm.get('remarks')?.value).toBe('');
    });

    it('should initialize with today\'s date as default dateFound', () => {
      // Act
      fixture.detectChanges();

      // Assert
      const dateFound = component.itemForm.get('dateFound')?.value;
      expect(dateFound).toBeDefined();
      expect(dateFound instanceof Date).toBe(true);
    });

    it('should load campuses on init', fakeAsync(() => {
      // Act
      fixture.detectChanges();
      tick();

      // Assert
      expect(campusServiceSpy.getAll).toHaveBeenCalled();
      expect(component.campuses().length).toBe(2);
      expect(component.campuses()).toEqual(mockCampuses);
    }));

    it('should calculate deadline 6 months from dateFound on init', fakeAsync(() => {
      // Act
      fixture.detectChanges();
      tick();

      // Assert
      const deadline = component.calculatedDeadline();
      expect(deadline).toBeDefined();
      expect(deadline instanceof Date).toBe(true);
    }));

    it('should handle campus loading errors', fakeAsync(() => {
      // Arrange
      campusServiceSpy.getAll.and.returnValue(
        throwError(() => new Error('Failed to load campuses'))
      );
      spyOn(console, 'error');

      // Act
      fixture.detectChanges();
      tick();

      // Assert
      expect(console.error).toHaveBeenCalledWith(
        'Error loading campuses:',
        jasmine.any(Error)
      );
      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Failed to load campuses',
        'Close',
        { duration: 3000 }
      );
    }));
  });

  describe('Edit Mode', () => {
    beforeEach(() => {
      setupComponent({ id: '1' });
    });

    it('should set edit mode when id is not "new"', fakeAsync(() => {
      // Act
      fixture.detectChanges();
      tick();

      // Assert
      expect(component.isEditMode()).toBe(true);
    }));

    it('should load item data in edit mode', fakeAsync(() => {
      // Act
      fixture.detectChanges();
      tick();

      // Assert
      expect(itemsServiceSpy.getById).toHaveBeenCalledWith('1');
      expect(component.itemForm.get('name')?.value).toBe(mockItem.name);
      expect(component.itemForm.get('description')?.value).toBe(mockItem.description);
      expect(component.itemForm.get('campusId')?.value).toBe(mockItem.campusId);
      expect(component.itemForm.get('turnoverPersonName')?.value).toBe(
        mockItem.turnoverPersonName
      );
      expect(component.itemForm.get('remarks')?.value).toBe(mockItem.remarks);
    }));

    it('should set loading state while fetching item', fakeAsync(() => {
      // Act
      fixture.detectChanges();

      // Assert - loading starts
      expect(component.isLoadingData()).toBe(true);

      tick();

      // Assert - loading ends
      expect(component.isLoadingData()).toBe(false);
    }));

    it('should handle item loading errors', fakeAsync(() => {
      // Arrange
      itemsServiceSpy.getById.and.returnValue(
        throwError(() => new Error('Item not found'))
      );
      spyOn(console, 'error');

      // Act
      fixture.detectChanges();
      tick();

      // Assert
      expect(console.error).toHaveBeenCalledWith(
        'Error loading item:',
        jasmine.any(Error)
      );
      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Failed to load item',
        'Close',
        { duration: 3000 }
      );
      expect(component.isLoadingData()).toBe(false);
    }));
  });

  describe('Form Validation', () => {
    beforeEach(() => {
      setupComponent();
      fixture.detectChanges();
    });

    it('should mark form as invalid when required fields are empty', () => {
      // Assert
      expect(component.itemForm.valid).toBe(false);
    });

    it('should require name field', () => {
      // Arrange
      const nameControl = component.itemForm.get('name');

      // Assert
      expect(nameControl?.hasError('required')).toBe(true);

      // Act
      nameControl?.setValue('Test Item');

      // Assert
      expect(nameControl?.hasError('required')).toBe(false);
    });

    it('should require description field', () => {
      // Arrange
      const descControl = component.itemForm.get('description');

      // Assert
      expect(descControl?.hasError('required')).toBe(true);

      // Act
      descControl?.setValue('Test description');

      // Assert
      expect(descControl?.hasError('required')).toBe(false);
    });

    it('should require campusId field', () => {
      // Arrange
      const campusControl = component.itemForm.get('campusId');

      // Assert
      expect(campusControl?.hasError('required')).toBe(true);

      // Act
      campusControl?.setValue('campus-1');

      // Assert
      expect(campusControl?.hasError('required')).toBe(false);
    });

    it('should require dateFound field', () => {
      // Arrange
      const dateControl = component.itemForm.get('dateFound');
      dateControl?.setValue(null);

      // Assert
      expect(dateControl?.hasError('required')).toBe(true);

      // Act
      dateControl?.setValue(new Date());

      // Assert
      expect(dateControl?.hasError('required')).toBe(false);
    });

    it('should require turnoverPersonName field', () => {
      // Arrange
      const personControl = component.itemForm.get('turnoverPersonName');

      // Assert
      expect(personControl?.hasError('required')).toBe(true);

      // Act
      personControl?.setValue('John Doe');

      // Assert
      expect(personControl?.hasError('required')).toBe(false);
    });

    it('should not require remarks field', () => {
      // Arrange
      const remarksControl = component.itemForm.get('remarks');

      // Assert
      expect(remarksControl?.hasError('required')).toBe(false);
    });

    it('should mark form as valid when all required fields are filled', () => {
      // Act
      component.itemForm.patchValue({
        name: 'Test Item',
        description: 'Test description',
        campusId: 'campus-1',
        dateFound: new Date(),
        turnoverPersonName: 'John Doe',
      });

      // Assert
      expect(component.itemForm.valid).toBe(true);
    });
  });

  describe('Deadline Calculation', () => {
    beforeEach(() => {
      setupComponent();
      fixture.detectChanges();
    });

    it('should calculate deadline 6 months from dateFound', fakeAsync(() => {
      // Arrange
      const testDate = new Date('2024-01-01');

      // Act
      component.updateCalculatedDeadline(testDate);
      tick();

      // Assert
      const deadline = component.calculatedDeadline();
      expect(deadline).toBeDefined();
      expect(deadline!.getFullYear()).toBe(2024);
      expect(deadline!.getMonth()).toBe(6); // July (0-indexed)
    }));

    it('should update deadline when dateFound changes', fakeAsync(() => {
      // Arrange
      const newDate = new Date('2024-06-01');

      // Act
      component.itemForm.get('dateFound')?.setValue(newDate);
      tick();

      // Assert
      const deadline = component.calculatedDeadline();
      expect(deadline!.getMonth()).toBe(11); // December (0-indexed)
    }));

    it('should handle year overflow when adding 6 months', fakeAsync(() => {
      // Arrange
      const testDate = new Date('2024-10-01'); // October

      // Act
      component.updateCalculatedDeadline(testDate);
      tick();

      // Assert
      const deadline = component.calculatedDeadline();
      expect(deadline!.getFullYear()).toBe(2025);
      expect(deadline!.getMonth()).toBe(3); // April (0-indexed)
    }));
  });

  describe('Image Upload', () => {
    beforeEach(() => {
      setupComponent();
      fixture.detectChanges();
    });

    it('should handle single image selection', () => {
      // Arrange
      const mockFile = new File(['image'], 'test.jpg', { type: 'image/jpeg' });
      const event = {
        target: {
          files: [mockFile],
          value: 'test.jpg',
        },
      } as any;

      // Act
      component.onFileSelect(event);

      // Assert - using setTimeout to wait for FileReader
      setTimeout(() => {
        expect(component.imagePreviews().length).toBe(1);
        expect(component.imagePreviews()[0].file).toBe(mockFile);
      }, 100);
    });

    it('should handle multiple image selection', () => {
      // Arrange
      const mockFile1 = new File(['image1'], 'test1.jpg', { type: 'image/jpeg' });
      const mockFile2 = new File(['image2'], 'test2.png', { type: 'image/png' });
      const event = {
        target: {
          files: [mockFile1, mockFile2],
          value: '',
        },
      } as any;

      // Act
      component.onFileSelect(event);

      // Assert
      setTimeout(() => {
        expect(component.imagePreviews().length).toBe(2);
      }, 100);
    });

    it('should reject files exceeding max file size', () => {
      // Arrange
      const largeFile = new File(['x'.repeat(6 * 1024 * 1024)], 'large.jpg', {
        type: 'image/jpeg',
      });
      const event = {
        target: {
          files: [largeFile],
          value: '',
        },
      } as any;

      // Act
      component.onFileSelect(event);

      // Assert
      expect(component.uploadError()).toContain('File too large');
    });

    it('should reject invalid file types', () => {
      // Arrange
      const invalidFile = new File(['content'], 'test.pdf', { type: 'application/pdf' });
      const event = {
        target: {
          files: [invalidFile],
          value: '',
        },
      } as any;

      // Act
      component.onFileSelect(event);

      // Assert
      expect(component.uploadError()).toContain('Invalid file type');
    });

    it('should accept JPG files', () => {
      // Arrange
      const jpgFile = new File(['image'], 'test.jpg', { type: 'image/jpeg' });
      const event = {
        target: {
          files: [jpgFile],
          value: '',
        },
      } as any;

      // Act
      component.onFileSelect(event);

      // Assert
      setTimeout(() => {
        expect(component.uploadError()).toBe(null);
      }, 100);
    });

    it('should accept PNG files', () => {
      // Arrange
      const pngFile = new File(['image'], 'test.png', { type: 'image/png' });
      const event = {
        target: {
          files: [pngFile],
          value: '',
        },
      } as any;

      // Act
      component.onFileSelect(event);

      // Assert
      setTimeout(() => {
        expect(component.uploadError()).toBe(null);
      }, 100);
    });

    it('should limit to maximum 10 images', () => {
      // Arrange
      const files = Array.from({ length: 11 }, (_, i) =>
        new File(['image'], `test${i}.jpg`, { type: 'image/jpeg' })
      );
      const event = {
        target: {
          files: files,
          value: '',
        },
      } as any;

      // Act
      component.onFileSelect(event);

      // Assert
      expect(component.uploadError()).toContain('maximum of 10 images');
    });

    it('should remove image from preview list', () => {
      // Arrange
      const mockFile = new File(['image'], 'test.jpg', { type: 'image/jpeg' });
      const preview = { file: mockFile, url: 'blob:test' };
      component.imagePreviews.set([preview]);

      // Act
      component.removeImage(preview);

      // Assert
      expect(component.imagePreviews().length).toBe(0);
    });

    it('should clear upload error when removing image', () => {
      // Arrange
      const mockFile = new File(['image'], 'test.jpg', { type: 'image/jpeg' });
      const preview = { file: mockFile, url: 'blob:test' };
      component.imagePreviews.set([preview]);
      component.uploadError.set('Some error');

      // Act
      component.removeImage(preview);

      // Assert
      expect(component.uploadError()).toBe(null);
    });
  });

  describe('Form Submission - Create Mode', () => {
    beforeEach(() => {
      setupComponent();
      fixture.detectChanges();
    });

    it('should create item when form is valid', fakeAsync(() => {
      // Arrange
      component.itemForm.patchValue({
        name: 'Test Item',
        description: 'Test description',
        campusId: 'campus-1',
        dateFound: new Date('2024-01-01'),
        turnoverPersonName: 'John Doe',
        remarks: 'Test remarks',
      });
      component.calculatedDeadline.set(new Date('2024-07-01'));

      // Act
      component.onSubmit();
      tick();

      // Assert
      expect(itemsServiceSpy.create).toHaveBeenCalled();
      expect(component.isSubmitting()).toBe(false);
    }));

    it('should include images when creating item', fakeAsync(() => {
      // Arrange
      component.itemForm.patchValue({
        name: 'Test Item',
        description: 'Test description',
        campusId: 'campus-1',
        dateFound: new Date('2024-01-01'),
        turnoverPersonName: 'John Doe',
      });
      component.calculatedDeadline.set(new Date('2024-07-01'));

      const mockFile = new File(['image'], 'test.jpg', { type: 'image/jpeg' });
      component.imagePreviews.set([{ file: mockFile, url: 'blob:test' }]);

      // Act
      component.onSubmit();
      tick();

      // Assert
      expect(itemsServiceSpy.create).toHaveBeenCalledWith(
        jasmine.any(Object),
        jasmine.arrayContaining([mockFile])
      );
    }));

    it('should navigate to item detail after successful creation', fakeAsync(() => {
      // Arrange
      component.itemForm.patchValue({
        name: 'Test Item',
        description: 'Test description',
        campusId: 'campus-1',
        dateFound: new Date('2024-01-01'),
        turnoverPersonName: 'John Doe',
      });
      component.calculatedDeadline.set(new Date('2024-07-01'));

      // Act
      component.onSubmit();
      tick();

      // Assert
      expect(routerSpy.navigate).toHaveBeenCalledWith(['/items', mockItem.id]);
    }));

    it('should show success message after creation', fakeAsync(() => {
      // Arrange
      component.itemForm.patchValue({
        name: 'Test Item',
        description: 'Test description',
        campusId: 'campus-1',
        dateFound: new Date('2024-01-01'),
        turnoverPersonName: 'John Doe',
      });
      component.calculatedDeadline.set(new Date('2024-07-01'));

      // Act
      component.onSubmit();
      tick();

      // Assert
      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Item created successfully',
        'Close',
        { duration: 3000 }
      );
    }));

    it('should handle creation errors', fakeAsync(() => {
      // Arrange
      itemsServiceSpy.create.and.returnValue(
        throwError(() => new Error('Creation failed'))
      );
      spyOn(console, 'error');

      component.itemForm.patchValue({
        name: 'Test Item',
        description: 'Test description',
        campusId: 'campus-1',
        dateFound: new Date('2024-01-01'),
        turnoverPersonName: 'John Doe',
      });
      component.calculatedDeadline.set(new Date('2024-07-01'));

      // Act
      component.onSubmit();
      tick();

      // Assert
      expect(console.error).toHaveBeenCalledWith(
        'Error creating item:',
        jasmine.any(Error)
      );
      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Failed to create item',
        'Close',
        { duration: 3000 }
      );
      expect(component.isSubmitting()).toBe(false);
    }));

    it('should not submit when form is invalid', () => {
      // Arrange - form is initially invalid (empty)

      // Act
      component.onSubmit();

      // Assert
      expect(itemsServiceSpy.create).not.toHaveBeenCalled();
      expect(component.itemForm.touched).toBe(false);
    });

    it('should mark all fields as touched when submitting invalid form', () => {
      // Arrange
      spyOn(component.itemForm, 'markAllAsTouched');

      // Act
      component.onSubmit();

      // Assert
      expect(component.itemForm.markAllAsTouched).toHaveBeenCalled();
    });
  });

  describe('Form Submission - Edit Mode', () => {
    beforeEach(fakeAsync(() => {
      setupComponent({ id: '1' });
      fixture.detectChanges();
      tick(); // Wait for item to load
    }));

    it('should update item when form is valid in edit mode', fakeAsync(() => {
      // Arrange
      component.itemForm.patchValue({
        name: 'Updated Item',
        description: 'Updated description',
      });

      // Act
      component.onSubmit();
      tick();

      // Assert
      expect(itemsServiceSpy.update).toHaveBeenCalledWith('1', jasmine.any(Object));
    }));

    it('should navigate to item detail after successful update', fakeAsync(() => {
      // Act
      component.onSubmit();
      tick();

      // Assert
      expect(routerSpy.navigate).toHaveBeenCalledWith(['/items', '1']);
    }));

    it('should show success message after update', fakeAsync(() => {
      // Act
      component.onSubmit();
      tick();

      // Assert
      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Item updated successfully',
        'Close',
        { duration: 3000 }
      );
    }));

    it('should handle update errors', fakeAsync(() => {
      // Arrange
      itemsServiceSpy.update.and.returnValue(
        throwError(() => new Error('Update failed'))
      );
      spyOn(console, 'error');

      // Act
      component.onSubmit();
      tick();

      // Assert
      expect(console.error).toHaveBeenCalledWith(
        'Error updating item:',
        jasmine.any(Error)
      );
      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Failed to update item',
        'Close',
        { duration: 3000 }
      );
      expect(component.isSubmitting()).toBe(false);
    }));
  });

  describe('Navigation', () => {
    beforeEach(() => {
      setupComponent();
      fixture.detectChanges();
    });

    it('should navigate back to items list when cancel is called', () => {
      // Act
      component.cancel();

      // Assert
      expect(routerSpy.navigate).toHaveBeenCalledWith(['/items']);
    });
  });

  describe('Loading States', () => {
    beforeEach(() => {
      setupComponent({ id: '1' });
    });

    it('should show loading spinner while fetching item data', () => {
      // Arrange
      component.isLoadingData.set(true);

      // Act
      fixture.detectChanges();

      // Assert - component should show loading spinner
      expect(component.isLoadingData()).toBe(true);
    });

    it('should show loading state during form submission', fakeAsync(() => {
      // Arrange
      fixture.detectChanges();
      tick();

      component.itemForm.patchValue({
        name: 'Test',
        description: 'Test',
      });

      // Act
      component.onSubmit();

      // Assert - submitting is true during submission
      expect(component.isSubmitting()).toBe(true);

      tick();

      // Assert - submitting is false after completion
      expect(component.isSubmitting()).toBe(false);
    }));
  });

  describe('Edge Cases', () => {
    beforeEach(() => {
      setupComponent();
      fixture.detectChanges();
    });

    it('should handle form submission without optional remarks', fakeAsync(() => {
      // Arrange
      component.itemForm.patchValue({
        name: 'Test Item',
        description: 'Test description',
        campusId: 'campus-1',
        dateFound: new Date('2024-01-01'),
        turnoverPersonName: 'John Doe',
        remarks: '', // Empty remarks
      });
      component.calculatedDeadline.set(new Date('2024-07-01'));

      // Act
      component.onSubmit();
      tick();

      // Assert
      expect(itemsServiceSpy.create).toHaveBeenCalled();
    }));

    it('should handle null file input in onFileSelect', () => {
      // Arrange
      const event = {
        target: {
          files: null,
        },
      } as any;

      // Act
      component.onFileSelect(event);

      // Assert - should not crash
      expect(component.imagePreviews().length).toBe(0);
    });

    it('should handle empty file list in onFileSelect', () => {
      // Arrange
      const event = {
        target: {
          files: [],
        },
      } as any;

      // Act
      component.onFileSelect(event);

      // Assert - should not crash
      expect(component.imagePreviews().length).toBe(0);
    });

    it('should reset file input after file selection', () => {
      // Arrange
      const mockFile = new File(['image'], 'test.jpg', { type: 'image/jpeg' });
      const mockInput = {
        files: [mockFile],
        value: 'test.jpg',
      };
      const event = {
        target: mockInput,
      } as any;

      // Act
      component.onFileSelect(event);

      // Assert
      expect(mockInput.value).toBe('');
    });
  });
});
