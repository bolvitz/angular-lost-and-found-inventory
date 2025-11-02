import { User } from './user.model';
import { Campus } from './campus.model';

export enum ItemStatusName {
  ACTIVE = 'active',
  CLAIMED = 'claimed',
  UNCLAIMED = 'unclaimed',
  DONATED = 'donated',
}

export interface ItemStatus {
  id: string;
  statusName: ItemStatusName;
  description?: string;
  createdAt: Date;
}

export interface ItemImage {
  id: string;
  itemId: string;
  fileName: string;
  filePath: string;
  fileSize?: number;
  mimeType?: string;
  isPrimary: boolean;
  uploadedBy: User;
  uploadedById: string;
  createdAt: Date;
}

export interface Item {
  id: string;
  name: string;
  description: string;
  dateFound: Date;
  turnoverPersonName: string;
  campus: Campus;
  campusId: string;
  status: ItemStatus;
  statusId: string;
  dateDeadlineUnclaimed: Date;
  remarks?: string;
  claimedByName?: string;
  claimedByContact?: string;
  claimDate?: Date;
  createdBy: User;
  createdById: string;
  updatedBy?: User;
  updatedById?: string;
  createdAt: Date;
  updatedAt: Date;
  images: ItemImage[];
}

export interface CreateItemDto {
  name: string;
  description: string;
  dateFound: string;
  turnoverPersonName: string;
  campusId: string;
  dateDeadlineUnclaimed: string;
  remarks?: string;
}

export interface UpdateItemDto extends Partial<CreateItemDto> {}

export interface ClaimItemDto {
  claimedByName: string;
  claimedByContact: string;
}

export interface ItemsFilter {
  campusId?: string;
  status?: ItemStatusName;
  searchTerm?: string;
}
