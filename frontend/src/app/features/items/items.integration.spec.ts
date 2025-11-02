/**
 * Integration Tests for Item Catalog Feature
 *
 * These tests verify critical user flows end-to-end:
 * - Browse and search items
 * - Create new items
 * - View item details
 * - Claim items
 * - Edit and delete items
 */

import { TestBed, ComponentFixture, fakeAsync, tick, flush } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { provideRouter } from '@angular/router';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { of } from 'rxjs';

import { ItemsListComponent } from './items-list/items-list.component';
import { ItemFormComponent } from './item-form/item-form.component';
import { ItemDetailComponent } from './item-detail/item-detail.component';
import { ItemsService } from '../../core/services/items.service';
import { CampusService } from '../../core/services/campus.service';
import { AuthService } from '../../core/services/auth.service';
import { Item, ItemStatusName, CreateItemDto } from '../../core/models/item.model';
import { Campus } from '../../core/models/campus.model';
import { UserRole } from '../../core/models/user.model';
import { environment } from '../../../environments/environment';

describe('Items Feature - Integration Tests', () => {
  let router: Router;
  let location: Location;
  let httpMock: HttpTestingController;
  let authServiceSpy: jasmine.SpyObj<AuthService>;
  let dialogSpy: jasmine.SpyObj<MatDialog>;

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

  const mockItems: Item[] = [
    {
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
    },
    {
      id: '2',
      name: 'Red Wallet',
      description: 'A red wallet with credit cards',
      dateFound: new Date('2024-01-15'),
      turnoverPersonName: 'Jane Smith',
      campus: mockCampuses[1],
      campusId: 'campus-2',
      status: {
        id: 'status-1',
        statusName: ItemStatusName.ACTIVE,
        description: 'Active',
        createdAt: new Date(),
      },
      statusId: 'status-1',
      dateDeadlineUnclaimed: new Date('2024-07-15'),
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
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date('2024-01-15'),
      images: [],
    },
  ];

  beforeEach(async () => {
    authServiceSpy = jasmine.createSpyObj('AuthService', ['hasRole']);
    dialogSpy = jasmine.createSpyObj('MatDialog', ['open']);

    authServiceSpy.hasRole.and.returnValue(true);

    await TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        NoopAnimationsModule,
        ItemsListComponent,
        ItemFormComponent,
        ItemDetailComponent,
      ],
      providers: [
        provideRouter([
          { path: 'items', component: ItemsListComponent },
          { path: 'items/new', component: ItemFormComponent },
          { path: 'items/:id', component: ItemDetailComponent },
          { path: 'items/:id/edit', component: ItemFormComponent },
        ]),
        ItemsService,
        CampusService,
        { provide: AuthService, useValue: authServiceSpy },
        { provide: MatDialog, useValue: dialogSpy },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    location = TestBed.inject(Location);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('User Flow: Browse and Search Items', () => {
    let fixture: ComponentFixture<ItemsListComponent>;

    it('should display all items on initial load', fakeAsync(() => {
      // Act - Navigate to items list
      router.navigate(['/items']);
      tick();

      // Expect HTTP calls
      const itemsReq = httpMock.expectOne(`${environment.apiUrl}/items`);
      const campusReq = httpMock.expectOne(`${environment.apiUrl}/campuses`);
      itemsReq.flush(mockItems);
      campusReq.flush(mockCampuses);

      tick();

      // Assert
      expect(location.path()).toBe('/items');
    }));

    it('should filter items by search term', fakeAsync(() => {
      // Arrange - Navigate and load items
      router.navigate(['/items']);
      tick();

      fixture = TestBed.createComponent(ItemsListComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const itemsReq = httpMock.expectOne(`${environment.apiUrl}/items`);
      const campusReq = httpMock.expectOne(`${environment.apiUrl}/campuses`);
      itemsReq.flush(mockItems);
      campusReq.flush(mockCampuses);
      tick();

      // Act - Search for "backpack"
      component.searchControl.setValue('backpack');
      tick();
      fixture.detectChanges();

      // Assert
      const filteredItems = component.filteredItems();
      expect(filteredItems.length).toBe(1);
      expect(filteredItems[0].name).toContain('Backpack');
    }));

    it('should filter items by campus', fakeAsync(() => {
      // Arrange
      router.navigate(['/items']);
      tick();

      fixture = TestBed.createComponent(ItemsListComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const itemsReq = httpMock.expectOne(`${environment.apiUrl}/items`);
      const campusReq = httpMock.expectOne(`${environment.apiUrl}/campuses`);
      itemsReq.flush(mockItems);
      campusReq.flush(mockCampuses);
      tick();

      // Act - Filter by campus-1
      component.campusControl.setValue('campus-1');
      tick();
      fixture.detectChanges();

      // Assert
      const filteredItems = component.filteredItems();
      expect(filteredItems.length).toBe(1);
      expect(filteredItems[0].campusId).toBe('campus-1');
    }));

    it('should filter items by status', fakeAsync(() => {
      // Arrange
      router.navigate(['/items']);
      tick();

      fixture = TestBed.createComponent(ItemsListComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const itemsReq = httpMock.expectOne(`${environment.apiUrl}/items`);
      const campusReq = httpMock.expectOne(`${environment.apiUrl}/campuses`);
      itemsReq.flush(mockItems);
      campusReq.flush(mockCampuses);
      tick();

      // Act - Filter by ACTIVE status
      component.statusControl.setValue(ItemStatusName.ACTIVE);
      tick();
      fixture.detectChanges();

      // Assert
      const filteredItems = component.filteredItems();
      expect(filteredItems.length).toBe(2);
      filteredItems.forEach(item => {
        expect(item.status.statusName).toBe(ItemStatusName.ACTIVE);
      });
    }));

    it('should apply multiple filters simultaneously', fakeAsync(() => {
      // Arrange
      router.navigate(['/items']);
      tick();

      fixture = TestBed.createComponent(ItemsListComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const itemsReq = httpMock.expectOne(`${environment.apiUrl}/items`);
      const campusReq = httpMock.expectOne(`${environment.apiUrl}/campuses`);
      itemsReq.flush(mockItems);
      campusReq.flush(mockCampuses);
      tick();

      // Act - Apply multiple filters
      component.searchControl.setValue('backpack');
      component.campusControl.setValue('campus-1');
      component.statusControl.setValue(ItemStatusName.ACTIVE);
      tick();
      fixture.detectChanges();

      // Assert
      const filteredItems = component.filteredItems();
      expect(filteredItems.length).toBe(1);
      expect(filteredItems[0].name).toContain('Backpack');
      expect(filteredItems[0].campusId).toBe('campus-1');
    }));

    it('should clear all filters', fakeAsync(() => {
      // Arrange
      router.navigate(['/items']);
      tick();

      fixture = TestBed.createComponent(ItemsListComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const itemsReq = httpMock.expectOne(`${environment.apiUrl}/items`);
      const campusReq = httpMock.expectOne(`${environment.apiUrl}/campuses`);
      itemsReq.flush(mockItems);
      campusReq.flush(mockCampuses);
      tick();

      component.searchControl.setValue('test');
      component.campusControl.setValue('campus-1');
      tick();

      // Act - Clear filters
      component.clearFilters();
      tick();
      fixture.detectChanges();

      // Assert
      expect(component.searchControl.value).toBe('');
      expect(component.campusControl.value).toBe('');
      expect(component.statusControl.value).toBe('');
      expect(component.filteredItems().length).toBe(2);
    }));
  });

  describe('User Flow: Create New Item', () => {
    it('should navigate to create form and create a new item', fakeAsync(() => {
      // Act - Navigate to new item form
      router.navigate(['/items/new']);
      tick();

      // Create component
      const fixture = TestBed.createComponent(ItemFormComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      // Expect campus load
      const campusReq = httpMock.expectOne(`${environment.apiUrl}/campuses`);
      campusReq.flush(mockCampuses);
      tick();

      // Fill form
      component.itemForm.patchValue({
        name: 'New Item',
        description: 'New item description',
        campusId: 'campus-1',
        dateFound: new Date('2024-02-01'),
        turnoverPersonName: 'Test User',
        remarks: 'Test remarks',
      });
      component.calculatedDeadline.set(new Date('2024-08-01'));

      // Act - Submit form
      component.onSubmit();
      tick();

      // Expect create request
      const createReq = httpMock.expectOne(`${environment.apiUrl}/items`);
      expect(createReq.request.method).toBe('POST');
      createReq.flush({ ...mockItems[0], id: '3', name: 'New Item' });

      tick();

      // Assert - Navigation should occur
      flush();
    }));

    it('should validate required fields before creating', fakeAsync(() => {
      // Arrange
      router.navigate(['/items/new']);
      tick();

      const fixture = TestBed.createComponent(ItemFormComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const campusReq = httpMock.expectOne(`${environment.apiUrl}/campuses`);
      campusReq.flush(mockCampuses);
      tick();

      // Act - Try to submit empty form
      component.onSubmit();
      tick();

      // Assert - No HTTP request should be made
      httpMock.expectNone(`${environment.apiUrl}/items`);
      expect(component.itemForm.valid).toBe(false);
    }));

    it('should upload images with new item', fakeAsync(() => {
      // Arrange
      router.navigate(['/items/new']);
      tick();

      const fixture = TestBed.createComponent(ItemFormComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const campusReq = httpMock.expectOne(`${environment.apiUrl}/campuses`);
      campusReq.flush(mockCampuses);
      tick();

      // Add images
      const mockFile = new File(['image'], 'test.jpg', { type: 'image/jpeg' });
      component.imagePreviews.set([{ file: mockFile, url: 'blob:test' }]);

      // Fill form
      component.itemForm.patchValue({
        name: 'Item with Image',
        description: 'Item with image',
        campusId: 'campus-1',
        dateFound: new Date('2024-02-01'),
        turnoverPersonName: 'Test User',
      });
      component.calculatedDeadline.set(new Date('2024-08-01'));

      // Act - Submit
      component.onSubmit();
      tick();

      // Assert
      const createReq = httpMock.expectOne(`${environment.apiUrl}/items`);
      expect(createReq.request.method).toBe('POST');
      expect(createReq.request.body instanceof FormData).toBe(true);
      createReq.flush({ ...mockItems[0], id: '3' });

      tick();
      flush();
    }));
  });

  describe('User Flow: View Item Details', () => {
    it('should navigate to item detail and display information', fakeAsync(() => {
      // Act - Navigate to item detail
      router.navigate(['/items/1']);
      tick();

      const fixture = TestBed.createComponent(ItemDetailComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      // Expect item load
      const itemReq = httpMock.expectOne(`${environment.apiUrl}/items/1`);
      itemReq.flush(mockItems[0]);

      tick();
      fixture.detectChanges();

      // Assert
      expect(component.item()).toBeTruthy();
      expect(component.item()!.id).toBe('1');
      expect(component.item()!.name).toBe('Blue Backpack');
      expect(location.path()).toBe('/items/1');
    }));

    it('should handle non-existent item gracefully', fakeAsync(() => {
      // Act - Navigate to non-existent item
      router.navigate(['/items/999']);
      tick();

      const fixture = TestBed.createComponent(ItemDetailComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      // Expect item load with error
      const itemReq = httpMock.expectOne(`${environment.apiUrl}/items/999`);
      itemReq.flush('Not found', { status: 404, statusText: 'Not Found' });

      tick();
      fixture.detectChanges();

      // Assert
      expect(component.item()).toBeNull();
    }));
  });

  describe('User Flow: Claim an Item', () => {
    it('should claim an active item successfully', fakeAsync(() => {
      // Arrange - Navigate to item detail
      router.navigate(['/items/1']);
      tick();

      const fixture = TestBed.createComponent(ItemDetailComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const itemReq = httpMock.expectOne(`${environment.apiUrl}/items/1`);
      itemReq.flush(mockItems[0]);
      tick();

      // Mock dialog response
      const dialogRefSpy = jasmine.createSpyObj('MatDialogRef', ['afterClosed']);
      dialogRefSpy.afterClosed.and.returnValue(of({
        claimedByName: 'John Smith',
        claimedByContact: 'john@example.com',
      }));
      dialogSpy.open.and.returnValue(dialogRefSpy);

      // Act - Open claim dialog
      component.openClaimDialog();
      tick();

      // Expect claim request
      const claimReq = httpMock.expectOne(`${environment.apiUrl}/items/1/claim`);
      expect(claimReq.request.method).toBe('POST');
      expect(claimReq.request.body).toEqual({
        claimedByName: 'John Smith',
        claimedByContact: 'john@example.com',
      });

      const claimedItem: Item = {
        ...mockItems[0],
        status: {
          id: 'status-2',
          statusName: ItemStatusName.CLAIMED,
          description: 'Claimed',
          createdAt: new Date(),
        },
        claimedByName: 'John Smith',
        claimedByContact: 'john@example.com',
        claimDate: new Date(),
      };
      claimReq.flush(claimedItem);

      tick();

      // Assert
      expect(component.item()!.status.statusName).toBe(ItemStatusName.CLAIMED);
      expect(component.item()!.claimedByName).toBe('John Smith');
    }));

    it('should not claim when dialog is cancelled', fakeAsync(() => {
      // Arrange
      router.navigate(['/items/1']);
      tick();

      const fixture = TestBed.createComponent(ItemDetailComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const itemReq = httpMock.expectOne(`${environment.apiUrl}/items/1`);
      itemReq.flush(mockItems[0]);
      tick();

      // Mock dialog cancelled
      const dialogRefSpy = jasmine.createSpyObj('MatDialogRef', ['afterClosed']);
      dialogRefSpy.afterClosed.and.returnValue(of(null));
      dialogSpy.open.and.returnValue(dialogRefSpy);

      // Act - Open and cancel claim dialog
      component.openClaimDialog();
      tick();

      // Assert - No claim request should be made
      httpMock.expectNone(`${environment.apiUrl}/items/1/claim`);
    }));
  });

  describe('User Flow: Edit Item', () => {
    it('should navigate to edit form and update item', fakeAsync(() => {
      // Act - Navigate to edit form
      router.navigate(['/items/1/edit']);
      tick();

      const fixture = TestBed.createComponent(ItemFormComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      // Expect item and campus load
      const itemReq = httpMock.expectOne(`${environment.apiUrl}/items/1`);
      const campusReq = httpMock.expectOne(`${environment.apiUrl}/campuses`);
      itemReq.flush(mockItems[0]);
      campusReq.flush(mockCampuses);

      tick();

      // Assert edit mode
      expect(component.isEditMode()).toBe(true);
      expect(component.itemForm.get('name')?.value).toBe('Blue Backpack');

      // Act - Update item
      component.itemForm.patchValue({ name: 'Updated Backpack' });
      component.onSubmit();
      tick();

      // Expect update request
      const updateReq = httpMock.expectOne(`${environment.apiUrl}/items/1`);
      expect(updateReq.request.method).toBe('PATCH');
      updateReq.flush({ ...mockItems[0], name: 'Updated Backpack' });

      tick();
      flush();
    }));
  });

  describe('User Flow: Delete Item', () => {
    it('should delete item after confirmation', fakeAsync(() => {
      // Arrange - Navigate to item detail
      router.navigate(['/items/1']);
      tick();

      const fixture = TestBed.createComponent(ItemDetailComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const itemReq = httpMock.expectOne(`${environment.apiUrl}/items/1`);
      itemReq.flush(mockItems[0]);
      tick();

      // Mock confirmation dialog
      const dialogRefSpy = jasmine.createSpyObj('MatDialogRef', ['afterClosed']);
      dialogRefSpy.afterClosed.and.returnValue(of(true));
      dialogSpy.open.and.returnValue(dialogRefSpy);

      // Act - Delete item
      component.deleteItem();
      tick();

      // Expect delete request
      const deleteReq = httpMock.expectOne(`${environment.apiUrl}/items/1`);
      expect(deleteReq.request.method).toBe('DELETE');
      deleteReq.flush(null);

      tick();
      flush();
    }));

    it('should not delete when confirmation is cancelled', fakeAsync(() => {
      // Arrange
      router.navigate(['/items/1']);
      tick();

      const fixture = TestBed.createComponent(ItemDetailComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const itemReq = httpMock.expectOne(`${environment.apiUrl}/items/1`);
      itemReq.flush(mockItems[0]);
      tick();

      // Mock cancelled confirmation
      const dialogRefSpy = jasmine.createSpyObj('MatDialogRef', ['afterClosed']);
      dialogRefSpy.afterClosed.and.returnValue(of(false));
      dialogSpy.open.and.returnValue(dialogRefSpy);

      // Act - Try to delete
      component.deleteItem();
      tick();

      // Assert - No delete request
      httpMock.expectNone(`${environment.apiUrl}/items/1`);
    }));
  });

  describe('User Flow: Navigation Between Views', () => {
    it('should navigate from list to detail to edit and back', fakeAsync(() => {
      // Start at list
      router.navigate(['/items']);
      tick();

      const listFixture = TestBed.createComponent(ItemsListComponent);
      listFixture.detectChanges();

      const itemsReq = httpMock.expectOne(`${environment.apiUrl}/items`);
      const campusReq = httpMock.expectOne(`${environment.apiUrl}/campuses`);
      itemsReq.flush(mockItems);
      campusReq.flush(mockCampuses);
      tick();

      expect(location.path()).toBe('/items');

      // Navigate to detail
      router.navigate(['/items/1']);
      tick();

      const detailFixture = TestBed.createComponent(ItemDetailComponent);
      detailFixture.detectChanges();

      const itemReq1 = httpMock.expectOne(`${environment.apiUrl}/items/1`);
      itemReq1.flush(mockItems[0]);
      tick();

      expect(location.path()).toBe('/items/1');

      // Navigate to edit
      router.navigate(['/items/1/edit']);
      tick();

      const editFixture = TestBed.createComponent(ItemFormComponent);
      editFixture.detectChanges();

      const itemReq2 = httpMock.expectOne(`${environment.apiUrl}/items/1`);
      const campusReq2 = httpMock.expectOne(`${environment.apiUrl}/campuses`);
      itemReq2.flush(mockItems[0]);
      campusReq2.flush(mockCampuses);
      tick();

      expect(location.path()).toBe('/items/1/edit');

      // Navigate back to list
      router.navigate(['/items']);
      tick();

      expect(location.path()).toBe('/items');
    }));
  });

  describe('Error Handling Across Features', () => {
    it('should handle network errors gracefully', fakeAsync(() => {
      // Arrange
      router.navigate(['/items']);
      tick();

      const fixture = TestBed.createComponent(ItemsListComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      // Simulate network error
      const itemsReq = httpMock.expectOne(`${environment.apiUrl}/items`);
      itemsReq.error(new ProgressEvent('error'));

      tick();

      // Assert - component should handle error gracefully
      expect(component.isLoading()).toBe(false);
    }));

    it('should handle server errors when creating items', fakeAsync(() => {
      // Arrange
      router.navigate(['/items/new']);
      tick();

      const fixture = TestBed.createComponent(ItemFormComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const campusReq = httpMock.expectOne(`${environment.apiUrl}/campuses`);
      campusReq.flush(mockCampuses);
      tick();

      component.itemForm.patchValue({
        name: 'Test Item',
        description: 'Test',
        campusId: 'campus-1',
        dateFound: new Date(),
        turnoverPersonName: 'Test',
      });
      component.calculatedDeadline.set(new Date());

      // Act - Submit with server error
      component.onSubmit();
      tick();

      const createReq = httpMock.expectOne(`${environment.apiUrl}/items`);
      createReq.flush('Server error', { status: 500, statusText: 'Internal Server Error' });

      tick();

      // Assert
      expect(component.isSubmitting()).toBe(false);
    }));
  });
});
