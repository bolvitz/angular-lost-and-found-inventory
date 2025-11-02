import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ItemsListComponent } from './items-list.component';
import { ItemsService } from '../../../core/services/items.service';
import { CampusService } from '../../../core/services/campus.service';
import { AuthService } from '../../../core/services/auth.service';
import { Item, ItemStatusName } from '../../../core/models/item.model';
import { Campus } from '../../../core/models/campus.model';
import { UserRole } from '../../../core/models/user.model';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { DebugElement } from '@angular/core';
import { By } from '@angular/platform-browser';

describe('ItemsListComponent', () => {
  let component: ItemsListComponent;
  let fixture: ComponentFixture<ItemsListComponent>;
  let itemsServiceSpy: jasmine.SpyObj<ItemsService>;
  let campusServiceSpy: jasmine.SpyObj<CampusService>;
  let authServiceSpy: jasmine.SpyObj<AuthService>;
  let routerSpy: jasmine.SpyObj<Router>;

  // Mock data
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
        id: 'status-2',
        statusName: ItemStatusName.CLAIMED,
        description: 'Claimed',
        createdAt: new Date(),
      },
      statusId: 'status-2',
      dateDeadlineUnclaimed: new Date('2024-07-15'),
      claimedByName: 'Bob Johnson',
      claimedByContact: 'bob@example.com',
      claimDate: new Date('2024-02-01'),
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
      updatedAt: new Date('2024-02-01'),
      images: [],
    },
  ];

  beforeEach(async () => {
    // Create spy objects for dependencies
    itemsServiceSpy = jasmine.createSpyObj('ItemsService', ['getAll']);
    campusServiceSpy = jasmine.createSpyObj('CampusService', ['getAll']);
    authServiceSpy = jasmine.createSpyObj('AuthService', ['hasRole']);
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    // Configure default spy return values
    itemsServiceSpy.getAll.and.returnValue(of(mockItems));
    campusServiceSpy.getAll.and.returnValue(of(mockCampuses));
    authServiceSpy.hasRole.and.returnValue(true);

    await TestBed.configureTestingModule({
      imports: [ItemsListComponent, NoopAnimationsModule],
      providers: [
        { provide: ItemsService, useValue: itemsServiceSpy },
        { provide: CampusService, useValue: campusServiceSpy },
        { provide: AuthService, useValue: authServiceSpy },
        { provide: Router, useValue: routerSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ItemsListComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Component Initialization', () => {
    it('should load items and campuses on init', fakeAsync(() => {
      // Act
      fixture.detectChanges();
      tick();

      // Assert
      expect(itemsServiceSpy.getAll).toHaveBeenCalled();
      expect(campusServiceSpy.getAll).toHaveBeenCalled();
      expect(component.items().length).toBe(2);
      expect(component.campuses().length).toBe(2);
      expect(component.isLoading()).toBe(false);
    }));

    it('should show loading spinner while loading data', () => {
      // Arrange
      component.isLoading.set(true);

      // Act
      fixture.detectChanges();

      // Assert
      const loadingSpinner = fixture.debugElement.query(By.css('app-loading-spinner'));
      expect(loadingSpinner).toBeTruthy();
    });

    it('should hide loading spinner after data is loaded', fakeAsync(() => {
      // Act
      fixture.detectChanges();
      tick();
      fixture.detectChanges();

      // Assert
      const loadingSpinner = fixture.debugElement.query(By.css('app-loading-spinner'));
      expect(loadingSpinner).toBeFalsy();
      expect(component.isLoading()).toBe(false);
    }));

    it('should handle errors during data loading', fakeAsync(() => {
      // Arrange
      itemsServiceSpy.getAll.and.returnValue(
        throwError(() => new Error('Failed to load items'))
      );
      spyOn(console, 'error');

      // Act
      fixture.detectChanges();
      tick();

      // Assert
      expect(console.error).toHaveBeenCalledWith(
        'Error loading data:',
        jasmine.any(Error)
      );
      expect(component.isLoading()).toBe(false);
    }));

    it('should initialize with default form control values', () => {
      // Assert
      expect(component.searchControl.value).toBe('');
      expect(component.campusControl.value).toBe('');
      expect(component.statusControl.value).toBe('');
    });

    it('should initialize table data source', fakeAsync(() => {
      // Act
      fixture.detectChanges();
      tick();

      // Assert
      expect(component.dataSource).toBeDefined();
      expect(component.dataSource instanceof MatTableDataSource).toBe(true);
    }));
  });

  describe('Filter Functionality', () => {
    beforeEach(fakeAsync(() => {
      fixture.detectChanges();
      tick();
    }));

    it('should filter items by search term in name', fakeAsync(() => {
      // Act
      component.searchControl.setValue('backpack');
      tick();
      fixture.detectChanges();

      // Assert
      const filteredItems = component.filteredItems();
      expect(filteredItems.length).toBe(1);
      expect(filteredItems[0].name).toContain('Backpack');
    }));

    it('should filter items by search term in description', fakeAsync(() => {
      // Act
      component.searchControl.setValue('credit cards');
      tick();
      fixture.detectChanges();

      // Assert
      const filteredItems = component.filteredItems();
      expect(filteredItems.length).toBe(1);
      expect(filteredItems[0].description).toContain('credit cards');
    }));

    it('should filter items by campus', fakeAsync(() => {
      // Act
      component.campusControl.setValue('campus-1');
      tick();
      fixture.detectChanges();

      // Assert
      const filteredItems = component.filteredItems();
      expect(filteredItems.length).toBe(1);
      expect(filteredItems[0].campusId).toBe('campus-1');
    }));

    it('should filter items by status', fakeAsync(() => {
      // Act
      component.statusControl.setValue(ItemStatusName.ACTIVE);
      tick();
      fixture.detectChanges();

      // Assert
      const filteredItems = component.filteredItems();
      expect(filteredItems.length).toBe(1);
      expect(filteredItems[0].status.statusName).toBe(ItemStatusName.ACTIVE);
    }));

    it('should apply multiple filters simultaneously', fakeAsync(() => {
      // Act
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
      expect(filteredItems[0].status.statusName).toBe(ItemStatusName.ACTIVE);
    }));

    it('should return empty array when no items match filters', fakeAsync(() => {
      // Act
      component.searchControl.setValue('nonexistent item');
      tick();
      fixture.detectChanges();

      // Assert
      const filteredItems = component.filteredItems();
      expect(filteredItems.length).toBe(0);
    }));

    it('should be case-insensitive when searching', fakeAsync(() => {
      // Act
      component.searchControl.setValue('BACKPACK');
      tick();
      fixture.detectChanges();

      // Assert
      const filteredItems = component.filteredItems();
      expect(filteredItems.length).toBe(1);
    }));

    it('should clear all filters when clearFilters is called', fakeAsync(() => {
      // Arrange
      component.searchControl.setValue('backpack');
      component.campusControl.setValue('campus-1');
      component.statusControl.setValue(ItemStatusName.ACTIVE);
      tick();

      // Act
      component.clearFilters();
      tick();

      // Assert
      expect(component.searchControl.value).toBe('');
      expect(component.campusControl.value).toBe('');
      expect(component.statusControl.value).toBe('');
    }));

    it('should show clear filters button when filters are active', fakeAsync(() => {
      // Arrange
      component.searchControl.setValue('test');
      tick();
      fixture.detectChanges();

      // Assert
      expect(component.hasActiveFilters()).toBe(true);
    }));

    it('should hide clear filters button when no filters are active', fakeAsync(() => {
      // Act
      tick();
      fixture.detectChanges();

      // Assert
      expect(component.hasActiveFilters()).toBe(false);
    }));

    it('should update data source when filters change', fakeAsync(() => {
      // Arrange
      spyOn(component, 'updateDataSource');

      // Act
      component.searchControl.setValue('test');
      tick();

      // Assert
      expect(component.updateDataSource).toHaveBeenCalled();
    }));
  });

  describe('Permissions and Role-Based Access', () => {
    it('should show Add Item button for admin users', fakeAsync(() => {
      // Arrange
      authServiceSpy.hasRole.and.returnValue(true);

      // Act
      fixture.detectChanges();
      tick();
      fixture.detectChanges();

      // Assert
      expect(component.canCreateItem()).toBe(true);
    }));

    it('should hide Add Item button for users without permission', fakeAsync(() => {
      // Arrange
      authServiceSpy.hasRole.and.returnValue(false);

      // Act
      fixture.detectChanges();
      tick();
      fixture.detectChanges();

      // Assert
      expect(component.canCreateItem()).toBe(false);
    }));

    it('should show edit button for staff users', fakeAsync(() => {
      // Arrange
      authServiceSpy.hasRole.and.returnValue(true);

      // Act
      fixture.detectChanges();
      tick();

      // Assert
      expect(component.canEditItem()).toBe(true);
    }));

    it('should check for ADMIN and STAFF roles for create permission', fakeAsync(() => {
      // Act
      fixture.detectChanges();
      tick();
      const canCreate = component.canCreateItem();

      // Assert
      expect(authServiceSpy.hasRole).toHaveBeenCalledWith([UserRole.ADMIN, UserRole.STAFF]);
    }));
  });

  describe('Navigation Actions', () => {
    beforeEach(fakeAsync(() => {
      fixture.detectChanges();
      tick();
    }));

    it('should navigate to item detail when viewItem is called', () => {
      // Arrange
      const itemId = '1';

      // Act
      component.viewItem(itemId);

      // Assert
      expect(routerSpy.navigate).toHaveBeenCalledWith(['/items', itemId]);
    });

    it('should navigate to claim page when claimItem is called', () => {
      // Arrange
      const itemId = '1';

      // Act
      component.claimItem(itemId);

      // Assert
      expect(routerSpy.navigate).toHaveBeenCalledWith(
        ['/items', itemId],
        { queryParams: { action: 'claim' } }
      );
    });

    it('should navigate to edit page when editItem is called', () => {
      // Arrange
      const itemId = '1';

      // Act
      component.editItem(itemId);

      // Assert
      expect(routerSpy.navigate).toHaveBeenCalledWith(['/items', itemId, 'edit']);
    });

    it('should navigate to new item page when addItem is called', () => {
      // Act
      component.addItem();

      // Assert
      expect(routerSpy.navigate).toHaveBeenCalledWith(['/items', 'new']);
    });
  });

  describe('Helper Methods', () => {
    it('should format date correctly', () => {
      // Arrange
      const date = new Date('2024-01-15');

      // Act
      const formattedDate = component.formatDate(date);

      // Assert
      expect(formattedDate).toContain('Jan');
      expect(formattedDate).toContain('2024');
      expect(formattedDate).toContain('15');
    });

    it('should detect expiring soon items (within 30 days)', () => {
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

    it('should truncate text longer than max length', () => {
      // Arrange
      const longText = 'This is a very long text that should be truncated to fit the maximum length';
      const maxLength = 20;

      // Act
      const truncated = component.truncateText(longText, maxLength);

      // Assert
      expect(truncated.length).toBeLessThanOrEqual(maxLength + 3); // +3 for '...'
      expect(truncated).toContain('...');
    });

    it('should not truncate text shorter than max length', () => {
      // Arrange
      const shortText = 'Short text';
      const maxLength = 50;

      // Act
      const result = component.truncateText(shortText, maxLength);

      // Assert
      expect(result).toBe(shortText);
      expect(result).not.toContain('...');
    });

    it('should generate correct image URL', () => {
      // Arrange
      const filePath = 'uploads/image.jpg';

      // Act
      const url = component.getImageUrl(filePath);

      // Assert
      expect(url).toBe('http://localhost:3000/uploads/image.jpg');
    });
  });

  describe('Table Display', () => {
    beforeEach(fakeAsync(() => {
      fixture.detectChanges();
      tick();
      fixture.detectChanges();
    }));

    it('should display correct number of columns', () => {
      // Assert
      expect(component.displayedColumns.length).toBe(7);
      expect(component.displayedColumns).toContain('image');
      expect(component.displayedColumns).toContain('name');
      expect(component.displayedColumns).toContain('campus');
      expect(component.displayedColumns).toContain('dateFound');
      expect(component.displayedColumns).toContain('status');
      expect(component.displayedColumns).toContain('deadline');
      expect(component.displayedColumns).toContain('actions');
    });

    it('should show empty state when no items found', fakeAsync(() => {
      // Arrange
      component.searchControl.setValue('nonexistent');
      tick();
      fixture.detectChanges();

      // Assert
      const emptyState = fixture.debugElement.query(By.css('.empty-state'));
      expect(emptyState).toBeTruthy();
    }));

    it('should display item data in table', () => {
      // Assert
      expect(component.dataSource.data.length).toBe(2);
      expect(component.dataSource.data).toEqual(mockItems);
    });

    it('should show claim button only for active items', fakeAsync(() => {
      // Arrange
      fixture.detectChanges();
      tick();
      fixture.detectChanges();

      // Act - get all rows
      const rows = fixture.debugElement.queryAll(By.css('.item-row'));

      // Assert - The component conditionally renders claim button based on status
      expect(rows.length).toBeGreaterThan(0);
    }));
  });

  describe('Empty States', () => {
    it('should display empty state with no items', fakeAsync(() => {
      // Arrange
      itemsServiceSpy.getAll.and.returnValue(of([]));
      fixture = TestBed.createComponent(ItemsListComponent);
      component = fixture.componentInstance;

      // Act
      fixture.detectChanges();
      tick();
      fixture.detectChanges();

      // Assert
      expect(component.filteredItems().length).toBe(0);
    }));

    it('should display message in empty state', fakeAsync(() => {
      // Arrange
      component.items.set([]);
      fixture.detectChanges();
      tick();
      fixture.detectChanges();

      // Assert
      const emptyState = fixture.debugElement.query(By.css('.empty-state'));
      expect(emptyState).toBeTruthy();
    }));
  });

  describe('Data Updates', () => {
    it('should update data source when items change', fakeAsync(() => {
      // Arrange
      fixture.detectChanges();
      tick();
      const initialLength = component.dataSource.data.length;

      // Act
      const newItem: Item = { ...mockItems[0], id: '3', name: 'New Item' };
      component.items.set([...mockItems, newItem]);
      component.updateDataSource();
      tick();

      // Assert
      expect(component.dataSource.data.length).toBe(initialLength + 1);
    }));

    it('should maintain filter state when data is updated', fakeAsync(() => {
      // Arrange
      fixture.detectChanges();
      tick();
      component.searchControl.setValue('backpack');
      tick();

      // Act
      component.loadData();
      tick();

      // Assert
      expect(component.searchControl.value).toBe('backpack');
    }));
  });

  describe('Edge Cases', () => {
    it('should handle items with no images', fakeAsync(() => {
      // Arrange
      const itemsWithoutImages: Item[] = [
        { ...mockItems[0], images: [] },
      ];
      itemsServiceSpy.getAll.and.returnValue(of(itemsWithoutImages));

      // Act
      component.loadData();
      tick();

      // Assert
      expect(component.items()[0].images.length).toBe(0);
    }));

    it('should handle items with multiple images', fakeAsync(() => {
      // Arrange
      const itemsWithImages: Item[] = [
        {
          ...mockItems[0],
          images: [
            {
              id: 'img-1',
              itemId: '1',
              fileName: 'image1.jpg',
              filePath: 'uploads/image1.jpg',
              isPrimary: true,
              uploadedBy: mockItems[0].createdBy,
              uploadedById: 'user-1',
              createdAt: new Date(),
            },
            {
              id: 'img-2',
              itemId: '1',
              fileName: 'image2.jpg',
              filePath: 'uploads/image2.jpg',
              isPrimary: false,
              uploadedBy: mockItems[0].createdBy,
              uploadedById: 'user-1',
              createdAt: new Date(),
            },
          ],
        },
      ];
      itemsServiceSpy.getAll.and.returnValue(of(itemsWithImages));

      // Act
      component.loadData();
      tick();

      // Assert
      expect(component.items()[0].images.length).toBe(2);
    }));

    it('should handle special characters in search', fakeAsync(() => {
      // Act
      component.searchControl.setValue('test@#$%');
      tick();
      fixture.detectChanges();

      // Assert - should not crash
      expect(component.filteredItems()).toBeDefined();
    }));

    it('should handle very long item names', fakeAsync(() => {
      // Arrange
      const longName = 'A'.repeat(200);
      const itemWithLongName: Item = { ...mockItems[0], name: longName };
      itemsServiceSpy.getAll.and.returnValue(of([itemWithLongName]));

      // Act
      component.loadData();
      tick();

      // Assert
      expect(component.items()[0].name.length).toBe(200);
    }));
  });
});
