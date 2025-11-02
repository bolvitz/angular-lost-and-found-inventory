export interface Campus {
  id: string;
  name: string;
  code: string;
  address?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateCampusDto {
  name: string;
  code: string;
  address?: string;
  isActive?: boolean;
}
