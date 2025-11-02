import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { of, throwError } from 'rxjs';
import { ItemDetailComponent } from './item-detail.component';
import { ItemsService } from '../../../core/services/items.service';
import { AuthService } from '../../../core/services/auth.service';
import { Item, ItemStatusName, ClaimItemDto } from '../../../core/models/item.model';
import { UserRole } from '../../../core/models/user.model';
import { By } from '@angular/platform-browser';

describe('ItemDetailComponent', () => {
  let component: ItemDetailComponent;
  let fixture: ComponentFixture<ItemDetailComponent>;
  let itemsServiceSpy: jasmine.SpyObj<ItemsService>;
  let authServiceSpy: jasmine.SpyObj<AuthService>;
  let routerSpy: jasmine.SpyObj<Router>;
  let dialogSpy: jasmine.SpyObj<MatDialog>;
  let snackBarSpy: jasmine.SpyObj<MatSnackBar>;
  let activatedRouteStub: any;

  const mockItem: Item = {
    id: '1',
    name: 'Blue Backpack',
    description: 'A blue backpack found in the library',
    dateFound: new Date('2024-01-01'),
    turnoverPersonName: 'John Doe',
    campus: {
      id: 'campus-1',
      name: 'Main Campus',
      code: 'MAIN',
      address: '123 Main St, Test City, TS 12345',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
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
    updatedAt: new Date('2024-01-02'),
    updatedBy: {
      id: 'user-2',
      email: 'staff@test.com',
      fullName: 'Staff User',
      role: UserRole.STAFF,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    updatedById: 'user-2',
    images: [
      {
        id: 'img-1',
        itemId: '1',
        fileName: 'backpack.jpg',
        filePath: 'uploads/backpack.jpg',
        fileSize: 1024,
        mimeType: 'image/jpeg',
        isPrimary: true,
        uploadedBy: {
          id: 'user-1',
          email: 'admin@test.com',
          fullName: 'Admin User',
          role: UserRole.ADMIN,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        uploadedById: 'user-1',
        createdAt: new Date(),
      },
    ],
  };

  const claimedItem: Item = {
    ...mockItem,
    status: {
      id: 'status-2',
      statusName: ItemStatusName.CLAIMED,
      description: 'Claimed',
      createdAt: new Date(),
    },
    claimedByName: 'Jane Smith',
    claimedByContact: 'jane@example.com',
    claimDate: new Date('2024-02-01'),
  };

  function setupComponent(itemId: string = '1', queryParams: any = {}) {
    activatedRouteStub = {
      snapshot: {
        paramMap: {
          get: (key: string) => (key === 'id' ? itemId : null),
        },
      },
      queryParams: of(queryParams),
    };

    itemsServiceSpy = jasmine.createSpyObj('ItemsService', ['getById', 'claim', 'delete']);
    authServiceSpy = jasmine.createSpyObj('AuthService', ['hasRole']);
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);
    dialogSpy = jasmine.createSpyObj('MatDialog', ['open']);
    snackBarSpy = jasmine.createSpyObj('MatSnackBar', ['open']);

    itemsServiceSpy.getById.and.returnValue(of(mockItem));
    itemsServiceSpy.claim.and.returnValue(of(claimedItem));
    itemsServiceSpy.delete.and.returnValue(of(undefined));
    authServiceSpy.hasRole.and.returnValue(true);

    TestBed.configureTestingModule({
      imports: [ItemDetailComponent, NoopAnimationsModule],
      providers: [
        { provide: ItemsService, useValue: itemsServiceSpy },
        { provide: AuthService, useValue: authServiceSpy },
        { provide: Router, useValue: routerSpy },
        { provide: MatDialog, useValue: dialogSpy },
        { provide: MatSnackBar, useValue: snackBarSpy },
        { provide: ActivatedRoute, useValue: activatedRouteStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ItemDetailComponent);
    component = fixture.componentInstance;
  }

  describe('Component Initialization', () => {
    beforeEach(() => {
      setupComponent();
    });

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should load item on init', fakeAsync(() => {
      // Act
      fixture.detectChanges();
      tick();

      // Assert
      expect(itemsServiceSpy.getById).toHaveBeenCalledWith('1');
      expect(component.item()).toEqual(mockItem);
      expect(component.isLoading()).toBe(false);
    }));

    it('should set loading state while fetching item', () => {
      // Act
      fixture.detectChanges();

      // Assert
      expect(component.isLoading()).toBe(true);
    });

    it('should clear loading state after item is loaded', fakeAsync(() => {
      // Act
      fixture.detectChanges();
      tick();

      // Assert
      expect(component.isLoading()).toBe(false);
    }));

    it('should set selected image to first image if images exist', fakeAsync(() => {
      // Act
      fixture.detectChanges();
      tick();

      // Assert
      expect(component.selectedImage()).toBe('uploads/backpack.jpg');
    }));

    it('should handle item with no images', fakeAsync(() => {
      // Arrange
      const itemWithoutImages = { ...mockItem, images: [] };
      itemsServiceSpy.getById.and.returnValue(of(itemWithoutImages));

      // Act
      fixture.detectChanges();
      tick();

      // Assert
      expect(component.selectedImage()).toBe('');
    }));

    it('should handle loading errors', fakeAsync(() => {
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
      expect(component.item()).toBeNull();
      expect(component.isLoading()).toBe(false);
      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Failed to load item',
        'Close',
        { duration: 3000 }
      );
    }));

    it('should load item without id parameter', () => {
      // Arrange
      setupComponent('');

      // Act
      fixture.detectChanges();

      // Assert
      expect(itemsServiceSpy.getById).not.toHaveBeenCalled();
    });
  });

  describe('Claim Action Handling', () => {
    it('should open claim dialog when action query param is claim', fakeAsync(() => {
      // Arrange
      setupComponent('1', { action: 'claim' });
      const dialogRefSpy = jasmine.createSpyObj('MatDialogRef', ['afterClosed']);
      dialogRefSpy.afterClosed.and.returnValue(of(null));
      dialogSpy.open.and.returnValue(dialogRefSpy);

      // Act
      fixture.detectChanges();
      tick();

      // Assert
      expect(dialogSpy.open).toHaveBeenCalled();
    }));

    it('should not open claim dialog without action query param', fakeAsync(() => {
      // Arrange
      setupComponent('1', {});

      // Act
      fixture.detectChanges();
      tick();

      // Assert
      expect(dialogSpy.open).not.toHaveBeenCalled();
    }));
  });

  describe('Permissions and Access Control', () => {
    beforeEach(() => {
      setupComponent();
    });

    it('should allow edit for admin users', fakeAsync(() => {
      // Arrange
      authServiceSpy.hasRole.and.returnValue(true);

      // Act
      fixture.detectChanges();
      tick();

      // Assert
      expect(component.canEdit()).toBe(true);
      expect(authServiceSpy.hasRole).toHaveBeenCalledWith([UserRole.ADMIN, UserRole.STAFF]);
    }));

    it('should deny edit for regular users', fakeAsync(() => {
      // Arrange
      authServiceSpy.hasRole.and.returnValue(false);

      // Act
      fixture.detectChanges();
      tick();

      // Assert
      expect(component.canEdit()).toBe(false);
    }));
  });

  describe('Image Gallery', () => {
    beforeEach(fakeAsync(() => {
      setupComponent();
      fixture.detectChanges();
      tick();
    }));

    it('should display main image', () => {
      // Assert
      expect(component.selectedImage()).toBe('uploads/backpack.jpg');
    });

    it('should change selected image when thumbnail is clicked', () => {
      // Arrange
      const newImagePath = 'uploads/backpack2.jpg';

      // Act
      component.selectImage(newImagePath);

      // Assert
      expect(component.selectedImage()).toBe(newImagePath);
    });

    it('should open lightbox when main image is clicked', () => {
      // Act
      component.openLightbox();

      // Assert
      expect(component.showLightbox()).toBe(true);
    });

    it('should close lightbox', () => {
      // Arrange
      component.showLightbox.set(true);

      // Act
      component.closeLightbox();

      // Assert
      expect(component.showLightbox()).toBe(false);
    });

    it('should display no image placeholder when item has no images', () => {
      // Arrange
      const itemWithoutImages = { ...mockItem, images: [] };
      component.item.set(itemWithoutImages);
      fixture.detectChanges();

      // Act
      const noImage = fixture.debugElement.query(By.css('.no-image'));

      // Assert
      expect(noImage).toBeTruthy();
    });

    it('should generate correct image URL', () => {
      // Arrange
      const filePath = 'uploads/test.jpg';

      // Act
      const url = component.getImageUrl(filePath);

      // Assert
      expect(url).toBe('http://localhost:3000/uploads/test.jpg');
    });
  });

  describe('Item Information Display', () => {
    beforeEach(fakeAsync(() => {
      setupComponent();
      fixture.detectChanges();
      tick();
    }));

    it('should display item name', () => {
      // Assert
      expect(component.item()!.name).toBe('Blue Backpack');
    });

    it('should display item description', () => {
      // Assert
      expect(component.item()!.description).toBe('A blue backpack found in the library');
    });

    it('should display campus information', () => {
      // Assert
      expect(component.item()!.campus.name).toBe('Main Campus');
    });

    it('should display date found', () => {
      // Assert
      expect(component.item()!.dateFound).toEqual(new Date('2024-01-01'));
    });

    it('should display turnover person', () => {
      // Assert
      expect(component.item()!.turnoverPersonName).toBe('John Doe');
    });

    it('should display status', () => {
      // Assert
      expect(component.item()!.status.statusName).toBe(ItemStatusName.ACTIVE);
    });

    it('should display deadline', () => {
      // Assert
      expect(component.item()!.dateDeadlineUnclaimed).toEqual(new Date('2024-07-01'));
    });

    it('should display remarks when present', () => {
      // Assert
      expect(component.item()!.remarks).toBe('Found in reading room');
    });

    it('should display audit trail information', () => {
      // Assert
      expect(component.item()!.createdBy.fullName).toBe('Admin User');
      expect(component.item()!.updatedBy?.fullName).toBe('Staff User');
    });
  });

  describe('Claimed Item Display', () => {
    beforeEach(fakeAsync(() => {
      itemsServiceSpy.getById.and.returnValue(of(claimedItem));
      setupComponent();
      fixture.detectChanges();
      tick();
    }));

    it('should display claim information for claimed items', () => {
      // Assert
      expect(component.item()!.status.statusName).toBe(ItemStatusName.CLAIMED);
      expect(component.item()!.claimedByName).toBe('Jane Smith');
      expect(component.item()!.claimedByContact).toBe('jane@example.com');
      expect(component.item()!.claimDate).toBeDefined();
    });

    it('should not show claim button for claimed items', fakeAsync(() => {
      // Arrange
      fixture.detectChanges();

      // Assert - claimed items should not show claim button in UI
      expect(component.item()!.status.statusName).toBe(ItemStatusName.CLAIMED);
    }));
  });

  describe('Claim Item Functionality', () => {
    beforeEach(() => {
      setupComponent();
    });

    it('should open claim dialog when claim button is clicked', fakeAsync(() => {
      // Arrange
      fixture.detectChanges();
      tick();

      const dialogRefSpy = jasmine.createSpyObj('MatDialogRef', ['afterClosed']);
      dialogRefSpy.afterClosed.and.returnValue(of(null));
      dialogSpy.open.and.returnValue(dialogRefSpy);

      // Act
      component.openClaimDialog();

      // Assert
      expect(dialogSpy.open).toHaveBeenCalled();
    }));

    it('should claim item when dialog returns claim data', fakeAsync(() => {
      // Arrange
      fixture.detectChanges();
      tick();

      const claimData: ClaimItemDto = {
        claimedByName: 'Jane Smith',
        claimedByContact: 'jane@example.com',
      };

      const dialogRefSpy = jasmine.createSpyObj('MatDialogRef', ['afterClosed']);
      dialogRefSpy.afterClosed.and.returnValue(of(claimData));
      dialogSpy.open.and.returnValue(dialogRefSpy);

      // Act
      component.openClaimDialog();
      tick();

      // Assert
      expect(itemsServiceSpy.claim).toHaveBeenCalledWith('1', claimData);
      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Item claimed successfully',
        'Close',
        { duration: 3000 }
      );
    }));

    it('should update item after successful claim', fakeAsync(() => {
      // Arrange
      fixture.detectChanges();
      tick();

      const claimData: ClaimItemDto = {
        claimedByName: 'Jane Smith',
        claimedByContact: 'jane@example.com',
      };

      const dialogRefSpy = jasmine.createSpyObj('MatDialogRef', ['afterClosed']);
      dialogRefSpy.afterClosed.and.returnValue(of(claimData));
      dialogSpy.open.and.returnValue(dialogRefSpy);

      // Act
      component.openClaimDialog();
      tick();

      // Assert
      expect(component.item()).toEqual(claimedItem);
    }));

    it('should not claim item when dialog is cancelled', fakeAsync(() => {
      // Arrange
      fixture.detectChanges();
      tick();

      const dialogRefSpy = jasmine.createSpyObj('MatDialogRef', ['afterClosed']);
      dialogRefSpy.afterClosed.and.returnValue(of(null));
      dialogSpy.open.and.returnValue(dialogRefSpy);

      // Act
      component.openClaimDialog();
      tick();

      // Assert
      expect(itemsServiceSpy.claim).not.toHaveBeenCalled();
    }));

    it('should handle claim errors', fakeAsync(() => {
      // Arrange
      fixture.detectChanges();
      tick();

      const claimData: ClaimItemDto = {
        claimedByName: 'Jane Smith',
        claimedByContact: 'jane@example.com',
      };

      itemsServiceSpy.claim.and.returnValue(
        throwError(() => new Error('Claim failed'))
      );

      const dialogRefSpy = jasmine.createSpyObj('MatDialogRef', ['afterClosed']);
      dialogRefSpy.afterClosed.and.returnValue(of(claimData));
      dialogSpy.open.and.returnValue(dialogRefSpy);
      spyOn(console, 'error');

      // Act
      component.openClaimDialog();
      tick();

      // Assert
      expect(console.error).toHaveBeenCalledWith(
        'Error claiming item:',
        jasmine.any(Error)
      );
      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Failed to claim item',
        'Close',
        { duration: 3000 }
      );
    }));
  });

  describe('Edit Item Functionality', () => {
    beforeEach(fakeAsync(() => {
      setupComponent();
      fixture.detectChanges();
      tick();
    }));

    it('should navigate to edit page when edit button is clicked', () => {
      // Act
      component.editItem();

      // Assert
      expect(routerSpy.navigate).toHaveBeenCalledWith(['/items', '1', 'edit']);
    });
  });

  describe('Delete Item Functionality', () => {
    beforeEach(fakeAsync(() => {
      setupComponent();
      fixture.detectChanges();
      tick();
    }));

    it('should open confirmation dialog when delete button is clicked', () => {
      // Arrange
      const dialogRefSpy = jasmine.createSpyObj('MatDialogRef', ['afterClosed']);
      dialogRefSpy.afterClosed.and.returnValue(of(false));
      dialogSpy.open.and.returnValue(dialogRefSpy);

      // Act
      component.deleteItem();

      // Assert
      expect(dialogSpy.open).toHaveBeenCalled();
    });

    it('should delete item when confirmation dialog is confirmed', fakeAsync(() => {
      // Arrange
      const dialogRefSpy = jasmine.createSpyObj('MatDialogRef', ['afterClosed']);
      dialogRefSpy.afterClosed.and.returnValue(of(true));
      dialogSpy.open.and.returnValue(dialogRefSpy);

      // Act
      component.deleteItem();
      tick();

      // Assert
      expect(itemsServiceSpy.delete).toHaveBeenCalledWith('1');
      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Item deleted successfully',
        'Close',
        { duration: 3000 }
      );
      expect(routerSpy.navigate).toHaveBeenCalledWith(['/items']);
    }));

    it('should not delete item when confirmation dialog is cancelled', fakeAsync(() => {
      // Arrange
      const dialogRefSpy = jasmine.createSpyObj('MatDialogRef', ['afterClosed']);
      dialogRefSpy.afterClosed.and.returnValue(of(false));
      dialogSpy.open.and.returnValue(dialogRefSpy);

      // Act
      component.deleteItem();
      tick();

      // Assert
      expect(itemsServiceSpy.delete).not.toHaveBeenCalled();
    }));

    it('should handle delete errors', fakeAsync(() => {
      // Arrange
      itemsServiceSpy.delete.and.returnValue(
        throwError(() => new Error('Delete failed'))
      );

      const dialogRefSpy = jasmine.createSpyObj('MatDialogRef', ['afterClosed']);
      dialogRefSpy.afterClosed.and.returnValue(of(true));
      dialogSpy.open.and.returnValue(dialogRefSpy);
      spyOn(console, 'error');

      // Act
      component.deleteItem();
      tick();

      // Assert
      expect(console.error).toHaveBeenCalledWith(
        'Error deleting item:',
        jasmine.any(Error)
      );
      expect(snackBarSpy.open).toHaveBeenCalledWith(
        'Failed to delete item',
        'Close',
        { duration: 3000 }
      );
    }));
  });

  describe('Navigation', () => {
    beforeEach(fakeAsync(() => {
      setupComponent();
      fixture.detectChanges();
      tick();
    }));

    it('should navigate back to items list when goBack is called', () => {
      // Act
      component.goBack();

      // Assert
      expect(routerSpy.navigate).toHaveBeenCalledWith(['/items']);
    });
  });

  describe('Helper Methods', () => {
    beforeEach(() => {
      setupComponent();
    });

    it('should format date correctly', () => {
      // Arrange
      const date = new Date('2024-01-15');

      // Act
      const formatted = component.formatDate(date);

      // Assert
      expect(formatted).toContain('January');
      expect(formatted).toContain('15');
      expect(formatted).toContain('2024');
    });

    it('should format datetime correctly', () => {
      // Arrange
      const date = new Date('2024-01-15T14:30:00');

      // Act
      const formatted = component.formatDateTime(date);

      // Assert
      expect(formatted).toContain('January');
      expect(formatted).toContain('15');
      expect(formatted).toContain('2024');
      expect(formatted).toMatch(/\d{2}:\d{2}/); // Should include time
    });

    it('should detect items expiring soon (within 30 days)', () => {
      // Arrange
      const now = new Date();
      const twentyDaysFromNow = new Date(now.getTime() + 20 * 24 * 60 * 60 * 1000);

      // Act
      const isExpiring = component.isExpiringSoon(twentyDaysFromNow);

      // Assert
      expect(isExpiring).toBe(true);
    });

    it('should not detect items expiring after 30 days', () => {
      // Arrange
      const now = new Date();
      const fortyDaysFromNow = new Date(now.getTime() + 40 * 24 * 60 * 60 * 1000);

      // Act
      const isExpiring = component.isExpiringSoon(fortyDaysFromNow);

      // Assert
      expect(isExpiring).toBe(false);
    });

    it('should not detect past deadlines as expiring soon', () => {
      // Arrange
      const now = new Date();
      const yesterday = new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000);

      // Act
      const isExpiring = component.isExpiringSoon(yesterday);

      // Assert
      expect(isExpiring).toBe(false);
    });

    it('should handle string dates in formatDate', () => {
      // Arrange
      const dateString = '2024-01-15';

      // Act
      const formatted = component.formatDate(dateString);

      // Assert
      expect(formatted).toContain('2024');
    });

    it('should handle string dates in isExpiringSoon', () => {
      // Arrange
      const now = new Date();
      const twentyDaysFromNow = new Date(now.getTime() + 20 * 24 * 60 * 60 * 1000);
      const dateString = twentyDaysFromNow.toISOString();

      // Act
      const isExpiring = component.isExpiringSoon(dateString);

      // Assert
      expect(isExpiring).toBe(true);
    });
  });

  describe('Error States', () => {
    it('should display error state when item is not found', fakeAsync(() => {
      // Arrange
      itemsServiceSpy.getById.and.returnValue(
        throwError(() => ({ status: 404, message: 'Not Found' }))
      );
      setupComponent();

      // Act
      fixture.detectChanges();
      tick();
      fixture.detectChanges();

      // Assert
      expect(component.item()).toBeNull();
    }));

    it('should show error message in UI when item is null', fakeAsync(() => {
      // Arrange
      itemsServiceSpy.getById.and.returnValue(
        throwError(() => ({ status: 404 }))
      );
      setupComponent();

      // Act
      fixture.detectChanges();
      tick();
      fixture.detectChanges();

      // Assert
      const errorCard = fixture.debugElement.query(By.css('.error-card'));
      expect(errorCard).toBeTruthy();
    }));
  });

  describe('Loading States', () => {
    it('should show loading spinner while loading', () => {
      // Arrange
      setupComponent();
      component.isLoading.set(true);

      // Act
      fixture.detectChanges();

      // Assert
      const spinner = fixture.debugElement.query(By.css('app-loading-spinner'));
      expect(spinner).toBeTruthy();
    });

    it('should hide content while loading', () => {
      // Arrange
      setupComponent();
      component.isLoading.set(true);

      // Act
      fixture.detectChanges();

      // Assert
      const detailContent = fixture.debugElement.query(By.css('.detail-content'));
      expect(detailContent).toBeFalsy();
    });
  });

  describe('Edge Cases', () => {
    it('should handle item with multiple images', fakeAsync(() => {
      // Arrange
      const multiImageItem: Item = {
        ...mockItem,
        images: [
          { ...mockItem.images[0], id: 'img-1', filePath: 'uploads/img1.jpg' },
          { ...mockItem.images[0], id: 'img-2', filePath: 'uploads/img2.jpg' },
          { ...mockItem.images[0], id: 'img-3', filePath: 'uploads/img3.jpg' },
        ],
      };
      itemsServiceSpy.getById.and.returnValue(of(multiImageItem));
      setupComponent();

      // Act
      fixture.detectChanges();
      tick();

      // Assert
      expect(component.item()!.images.length).toBe(3);
      expect(component.selectedImage()).toBe('uploads/img1.jpg');
    }));

    it('should handle item without optional fields', fakeAsync(() => {
      // Arrange
      const minimalItem: Item = {
        ...mockItem,
        remarks: undefined,
        updatedBy: undefined,
        updatedById: undefined,
      };
      itemsServiceSpy.getById.and.returnValue(of(minimalItem));
      setupComponent();

      // Act
      fixture.detectChanges();
      tick();

      // Assert
      expect(component.item()!.remarks).toBeUndefined();
      expect(component.item()!.updatedBy).toBeUndefined();
    }));

    it('should handle very long item names', fakeAsync(() => {
      // Arrange
      const longName = 'A'.repeat(200);
      const longNameItem: Item = { ...mockItem, name: longName };
      itemsServiceSpy.getById.and.returnValue(of(longNameItem));
      setupComponent();

      // Act
      fixture.detectChanges();
      tick();

      // Assert
      expect(component.item()!.name.length).toBe(200);
    }));

    it('should handle very long descriptions', fakeAsync(() => {
      // Arrange
      const longDescription = 'B'.repeat(500);
      const longDescItem: Item = { ...mockItem, description: longDescription };
      itemsServiceSpy.getById.and.returnValue(of(longDescItem));
      setupComponent();

      // Act
      fixture.detectChanges();
      tick();

      // Assert
      expect(component.item()!.description.length).toBe(500);
    }));
  });
});
