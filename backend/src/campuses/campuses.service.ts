import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Campus } from './entities/campus.entity';

export interface CreateCampusDto {
  name: string;
  code: string;
  address?: string;
  isActive?: boolean;
}

@Injectable()
export class CampusesService {
  constructor(
    @InjectRepository(Campus)
    private campusRepository: Repository<Campus>,
  ) {}

  async create(createCampusDto: CreateCampusDto): Promise<Campus> {
    const campus = this.campusRepository.create(createCampusDto);
    return this.campusRepository.save(campus);
  }

  async findAll(): Promise<Campus[]> {
    return this.campusRepository.find({
      where: { isActive: true },
      order: { name: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Campus> {
    const campus = await this.campusRepository.findOne({ where: { id } });
    if (!campus) {
      throw new NotFoundException(`Campus with ID ${id} not found`);
    }
    return campus;
  }

  async update(id: string, updateCampusDto: Partial<CreateCampusDto>): Promise<Campus> {
    const campus = await this.findOne(id);
    Object.assign(campus, updateCampusDto);
    return this.campusRepository.save(campus);
  }

  async remove(id: string): Promise<void> {
    const campus = await this.findOne(id);
    await this.campusRepository.remove(campus);
  }
}
