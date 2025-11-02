import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ItemsService } from './items.service';
import {
  Item,
  CreateItemDto,
  UpdateItemDto,
  ClaimItemDto,
  ItemsFilter,
  ItemStatusName,
} from '../models/item.model';
import { UserRole } from '../models/user.model';
import { environment } from '../../../environments/environment';

describe('ItemsService', () => {
  let service: ItemsService;
  let httpMock: HttpTestingController;
  const apiUrl = `${environment.apiUrl}/items`;

  // Mock data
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
      description: 'Active item',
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

  const mockItems: Item[] = [
    mockItem,
    { ...mockItem, id: '2', name: 'Red Wallet', campusId: 'campus-2' },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ItemsService],
    });

    service = TestBed.inject(ItemsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify(); // Verify that no unmatched requests are outstanding
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getAll', () => {
    it('should return all items without filters', () => {
      // Arrange & Act
      service.getAll().subscribe((items) => {
        // Assert
        expect(items).toEqual(mockItems);
        expect(items.length).toBe(2);
      });

      // Assert HTTP request
      const req = httpMock.expectOne(apiUrl);
      expect(req.request.method).toBe('GET');
      expect(req.request.params.keys().length).toBe(0);
      req.flush(mockItems);
    });

    it('should return items filtered by campusId', () => {
      // Arrange
      const filter: ItemsFilter = { campusId: 'campus-1' };

      // Act
      service.getAll(filter).subscribe((items) => {
        // Assert
        expect(items).toEqual([mockItem]);
      });

      // Assert HTTP request with params
      const req = httpMock.expectOne((request) => {
        return request.url === apiUrl && request.params.has('campusId');
      });
      expect(req.request.method).toBe('GET');
      expect(req.request.params.get('campusId')).toBe('campus-1');
      req.flush([mockItem]);
    });

    it('should return items filtered by status', () => {
      // Arrange
      const filter: ItemsFilter = { status: ItemStatusName.ACTIVE };

      // Act
      service.getAll(filter).subscribe((items) => {
        // Assert
        expect(items).toEqual(mockItems);
      });

      // Assert HTTP request
      const req = httpMock.expectOne((request) => {
        return request.url === apiUrl && request.params.has('status');
      });
      expect(req.request.method).toBe('GET');
      expect(req.request.params.get('status')).toBe(ItemStatusName.ACTIVE);
      req.flush(mockItems);
    });

    it('should return items with multiple filters', () => {
      // Arrange
      const filter: ItemsFilter = {
        campusId: 'campus-1',
        status: ItemStatusName.ACTIVE,
      };

      // Act
      service.getAll(filter).subscribe((items) => {
        // Assert
        expect(items).toEqual([mockItem]);
      });

      // Assert HTTP request
      const req = httpMock.expectOne((request) => {
        return (
          request.url === apiUrl &&
          request.params.has('campusId') &&
          request.params.has('status')
        );
      });
      expect(req.request.method).toBe('GET');
      expect(req.request.params.get('campusId')).toBe('campus-1');
      expect(req.request.params.get('status')).toBe(ItemStatusName.ACTIVE);
      req.flush([mockItem]);
    });

    it('should handle HTTP errors gracefully', () => {
      // Arrange
      const errorMessage = 'Server error';

      // Act
      service.getAll().subscribe({
        next: () => fail('should have failed with 500 error'),
        error: (error) => {
          // Assert
          expect(error.status).toBe(500);
          expect(error.statusText).toBe('Server Error');
        },
      });

      // Assert HTTP error
      const req = httpMock.expectOne(apiUrl);
      req.flush(errorMessage, { status: 500, statusText: 'Server Error' });
    });
  });

  describe('getById', () => {
    it('should return a single item by id', () => {
      // Arrange
      const itemId = '1';

      // Act
      service.getById(itemId).subscribe((item) => {
        // Assert
        expect(item).toEqual(mockItem);
        expect(item.id).toBe(itemId);
      });

      // Assert HTTP request
      const req = httpMock.expectOne(`${apiUrl}/${itemId}`);
      expect(req.request.method).toBe('GET');
      req.flush(mockItem);
    });

    it('should handle not found error when item does not exist', () => {
      // Arrange
      const itemId = 'non-existent';

      // Act
      service.getById(itemId).subscribe({
        next: () => fail('should have failed with 404 error'),
        error: (error) => {
          // Assert
          expect(error.status).toBe(404);
          expect(error.statusText).toBe('Not Found');
        },
      });

      // Assert HTTP error
      const req = httpMock.expectOne(`${apiUrl}/${itemId}`);
      req.flush('Item not found', { status: 404, statusText: 'Not Found' });
    });
  });

  describe('create', () => {
    it('should create an item without images', () => {
      // Arrange
      const createItemDto: CreateItemDto = {
        name: 'Blue Backpack',
        description: 'A blue backpack found in the library',
        dateFound: '2024-01-01',
        turnoverPersonName: 'John Doe',
        campusId: 'campus-1',
        dateDeadlineUnclaimed: '2024-07-01',
        remarks: 'Found in reading room',
      };

      // Act
      service.create(createItemDto).subscribe((item) => {
        // Assert
        expect(item).toEqual(mockItem);
        expect(item.name).toBe(createItemDto.name);
      });

      // Assert HTTP request
      const req = httpMock.expectOne(apiUrl);
      expect(req.request.method).toBe('POST');
      expect(req.request.body instanceof FormData).toBe(true);

      // Verify FormData contents
      const formData = req.request.body as FormData;
      expect(formData.get('name')).toBe(createItemDto.name);
      expect(formData.get('description')).toBe(createItemDto.description);
      expect(formData.get('campusId')).toBe(createItemDto.campusId);

      req.flush(mockItem);
    });

    it('should create an item with images', () => {
      // Arrange
      const createItemDto: CreateItemDto = {
        name: 'Blue Backpack',
        description: 'A blue backpack found in the library',
        dateFound: '2024-01-01',
        turnoverPersonName: 'John Doe',
        campusId: 'campus-1',
        dateDeadlineUnclaimed: '2024-07-01',
      };

      const mockFile1 = new File(['image1'], 'image1.jpg', { type: 'image/jpeg' });
      const mockFile2 = new File(['image2'], 'image2.png', { type: 'image/png' });
      const images = [mockFile1, mockFile2];

      // Act
      service.create(createItemDto, images).subscribe((item) => {
        // Assert
        expect(item).toEqual(mockItem);
      });

      // Assert HTTP request
      const req = httpMock.expectOne(apiUrl);
      expect(req.request.method).toBe('POST');
      expect(req.request.body instanceof FormData).toBe(true);

      req.flush(mockItem);
    });

    it('should create an item without optional remarks field', () => {
      // Arrange
      const createItemDto: CreateItemDto = {
        name: 'Blue Backpack',
        description: 'A blue backpack found in the library',
        dateFound: '2024-01-01',
        turnoverPersonName: 'John Doe',
        campusId: 'campus-1',
        dateDeadlineUnclaimed: '2024-07-01',
      };

      // Act
      service.create(createItemDto).subscribe((item) => {
        // Assert
        expect(item).toBeDefined();
      });

      // Assert HTTP request
      const req = httpMock.expectOne(apiUrl);
      expect(req.request.method).toBe('POST');
      req.flush(mockItem);
    });

    it('should handle validation errors when creating an item', () => {
      // Arrange
      const createItemDto: CreateItemDto = {
        name: '',
        description: '',
        dateFound: '2024-01-01',
        turnoverPersonName: 'John Doe',
        campusId: 'campus-1',
        dateDeadlineUnclaimed: '2024-07-01',
      };

      // Act
      service.create(createItemDto).subscribe({
        next: () => fail('should have failed with 400 error'),
        error: (error) => {
          // Assert
          expect(error.status).toBe(400);
          expect(error.statusText).toBe('Bad Request');
        },
      });

      // Assert HTTP error
      const req = httpMock.expectOne(apiUrl);
      req.flush('Validation failed', { status: 400, statusText: 'Bad Request' });
    });
  });

  describe('update', () => {
    it('should update an existing item', () => {
      // Arrange
      const itemId = '1';
      const updateItemDto: UpdateItemDto = {
        name: 'Updated Backpack',
        description: 'Updated description',
      };

      const updatedItem = { ...mockItem, ...updateItemDto };

      // Act
      service.update(itemId, updateItemDto).subscribe((item) => {
        // Assert
        expect(item.name).toBe('Updated Backpack');
        expect(item.description).toBe('Updated description');
      });

      // Assert HTTP request
      const req = httpMock.expectOne(`${apiUrl}/${itemId}`);
      expect(req.request.method).toBe('PATCH');
      expect(req.request.body).toEqual(updateItemDto);
      req.flush(updatedItem);
    });

    it('should update only specified fields', () => {
      // Arrange
      const itemId = '1';
      const updateItemDto: UpdateItemDto = {
        remarks: 'Updated remarks only',
      };

      const updatedItem = { ...mockItem, ...updateItemDto };

      // Act
      service.update(itemId, updateItemDto).subscribe((item) => {
        // Assert
        expect(item.remarks).toBe(updateItemDto.remarks);
      });

      // Assert HTTP request
      const req = httpMock.expectOne(`${apiUrl}/${itemId}`);
      expect(req.request.method).toBe('PATCH');
      req.flush(updatedItem);
    });

    it('should handle not found error when updating non-existent item', () => {
      // Arrange
      const itemId = 'non-existent';
      const updateItemDto: UpdateItemDto = { name: 'Updated Name' };

      // Act
      service.update(itemId, updateItemDto).subscribe({
        next: () => fail('should have failed with 404 error'),
        error: (error) => {
          // Assert
          expect(error.status).toBe(404);
        },
      });

      // Assert HTTP error
      const req = httpMock.expectOne(`${apiUrl}/${itemId}`);
      req.flush('Item not found', { status: 404, statusText: 'Not Found' });
    });
  });

  describe('claim', () => {
    it('should claim an item successfully', () => {
      // Arrange
      const itemId = '1';
      const claimItemDto: ClaimItemDto = {
        claimedByName: 'Jane Smith',
        claimedByContact: 'jane@example.com',
      };

      const claimedItem: Item = {
        ...mockItem,
        status: {
          id: 'status-2',
          statusName: ItemStatusName.CLAIMED,
          description: 'Claimed item',
          createdAt: new Date(),
        },
        claimedByName: claimItemDto.claimedByName,
        claimedByContact: claimItemDto.claimedByContact,
        claimDate: new Date(),
      };

      // Act
      service.claim(itemId, claimItemDto).subscribe((item) => {
        // Assert
        expect(item.status.statusName).toBe(ItemStatusName.CLAIMED);
        expect(item.claimedByName).toBe(claimItemDto.claimedByName);
        expect(item.claimedByContact).toBe(claimItemDto.claimedByContact);
        expect(item.claimDate).toBeDefined();
      });

      // Assert HTTP request
      const req = httpMock.expectOne(`${apiUrl}/${itemId}/claim`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(claimItemDto);
      req.flush(claimedItem);
    });

    it('should handle error when claiming already claimed item', () => {
      // Arrange
      const itemId = '1';
      const claimItemDto: ClaimItemDto = {
        claimedByName: 'Jane Smith',
        claimedByContact: 'jane@example.com',
      };

      // Act
      service.claim(itemId, claimItemDto).subscribe({
        next: () => fail('should have failed with 400 error'),
        error: (error) => {
          // Assert
          expect(error.status).toBe(400);
        },
      });

      // Assert HTTP error
      const req = httpMock.expectOne(`${apiUrl}/${itemId}/claim`);
      req.flush('Item already claimed', { status: 400, statusText: 'Bad Request' });
    });
  });

  describe('delete', () => {
    it('should delete an item successfully', () => {
      // Arrange
      const itemId = '1';

      // Act
      service.delete(itemId).subscribe((response) => {
        // Assert
        expect(response).toBeUndefined();
      });

      // Assert HTTP request
      const req = httpMock.expectOne(`${apiUrl}/${itemId}`);
      expect(req.request.method).toBe('DELETE');
      req.flush(null);
    });

    it('should handle not found error when deleting non-existent item', () => {
      // Arrange
      const itemId = 'non-existent';

      // Act
      service.delete(itemId).subscribe({
        next: () => fail('should have failed with 404 error'),
        error: (error) => {
          // Assert
          expect(error.status).toBe(404);
        },
      });

      // Assert HTTP error
      const req = httpMock.expectOne(`${apiUrl}/${itemId}`);
      req.flush('Item not found', { status: 404, statusText: 'Not Found' });
    });

    it('should handle unauthorized error when deleting without permission', () => {
      // Arrange
      const itemId = '1';

      // Act
      service.delete(itemId).subscribe({
        next: () => fail('should have failed with 403 error'),
        error: (error) => {
          // Assert
          expect(error.status).toBe(403);
        },
      });

      // Assert HTTP error
      const req = httpMock.expectOne(`${apiUrl}/${itemId}`);
      req.flush('Forbidden', { status: 403, statusText: 'Forbidden' });
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty array response from getAll', () => {
      // Act
      service.getAll().subscribe((items) => {
        // Assert
        expect(items).toEqual([]);
        expect(items.length).toBe(0);
      });

      // Assert HTTP request
      const req = httpMock.expectOne(apiUrl);
      req.flush([]);
    });

    it('should handle null or undefined filter values', () => {
      // Arrange
      const filter: ItemsFilter = {
        campusId: undefined,
        status: undefined,
      };

      // Act
      service.getAll(filter).subscribe((items) => {
        // Assert
        expect(items).toBeDefined();
      });

      // Assert HTTP request - should not include undefined params
      const req = httpMock.expectOne(apiUrl);
      expect(req.request.params.keys().length).toBe(0);
      req.flush(mockItems);
    });

    it('should handle network timeout errors', () => {
      // Act
      service.getAll().subscribe({
        next: () => fail('should have failed with timeout error'),
        error: (error) => {
          // Assert
          expect(error).toBeDefined();
        },
      });

      // Assert HTTP error
      const req = httpMock.expectOne(apiUrl);
      req.error(new ProgressEvent('timeout'));
    });
  });
});
