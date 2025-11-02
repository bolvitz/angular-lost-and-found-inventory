import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { Item } from './entities/item.entity';
import { ItemStatus, ItemStatusName } from './entities/item-status.entity';
import { CreateItemDto } from './dto/create-item.dto';
import { ClaimItemDto } from './dto/claim-item.dto';
import { AuditService } from '../audit/audit.service';
import { User } from '../users/entities/user.entity';

@Injectable()
export class ItemsService {
  constructor(
    @InjectRepository(Item)
    private itemRepository: Repository<Item>,
    @InjectRepository(ItemStatus)
    private itemStatusRepository: Repository<ItemStatus>,
    private auditService: AuditService,
  ) {}

  async create(createItemDto: CreateItemDto, user: User): Promise<Item> {
    // Get active status
    const activeStatus = await this.itemStatusRepository.findOne({
      where: { statusName: ItemStatusName.ACTIVE },
    });

    if (!activeStatus) {
      throw new BadRequestException('Active status not found');
    }

    // Validate deadline is after date found
    const dateFound = new Date(createItemDto.dateFound);
    const deadline = new Date(createItemDto.dateDeadlineUnclaimed);

    if (deadline <= dateFound) {
      throw new BadRequestException(
        'Deadline must be after the date found',
      );
    }

    const item = this.itemRepository.create({
      ...createItemDto,
      statusId: activeStatus.id,
      createdById: user.id,
      updatedById: user.id,
    });

    const savedItem = await this.itemRepository.save(item);

    // Log audit trail
    await this.auditService.logCreate('items', savedItem.id, savedItem, user);

    return this.findOne(savedItem.id);
  }

  async findAll(campusId?: string, status?: string): Promise<Item[]> {
    const query = this.itemRepository
      .createQueryBuilder('item')
      .leftJoinAndSelect('item.campus', 'campus')
      .leftJoinAndSelect('item.status', 'status')
      .leftJoinAndSelect('item.createdBy', 'createdBy')
      .leftJoinAndSelect('item.images', 'images')
      .orderBy('item.dateFound', 'DESC');

    if (campusId) {
      query.andWhere('item.campusId = :campusId', { campusId });
    }

    if (status) {
      query.andWhere('status.statusName = :status', { status });
    }

    return query.getMany();
  }

  async findOne(id: string): Promise<Item> {
    const item = await this.itemRepository.findOne({
      where: { id },
      relations: ['campus', 'status', 'createdBy', 'updatedBy', 'images'],
    });

    if (!item) {
      throw new NotFoundException(`Item with ID ${id} not found`);
    }

    return item;
  }

  async update(
    id: string,
    updateItemDto: Partial<CreateItemDto>,
    user: User,
  ): Promise<Item> {
    const item = await this.findOne(id);

    const oldData = { ...item };

    Object.assign(item, updateItemDto);
    item.updatedById = user.id;

    const updatedItem = await this.itemRepository.save(item);

    // Log audit trail
    await this.auditService.logUpdate(
      'items',
      item.id,
      oldData,
      updatedItem,
      user,
    );

    return this.findOne(updatedItem.id);
  }

  async claim(
    id: string,
    claimItemDto: ClaimItemDto,
    user: User,
  ): Promise<Item> {
    const item = await this.findOne(id);

    // Check if already claimed
    if (item.status.statusName === ItemStatusName.CLAIMED) {
      throw new BadRequestException('Item is already claimed');
    }

    const oldData = { ...item };

    // Get claimed status
    const claimedStatus = await this.itemStatusRepository.findOne({
      where: { statusName: ItemStatusName.CLAIMED },
    });

    if (!claimedStatus) {
      throw new BadRequestException('Claimed status not found');
    }

    item.statusId = claimedStatus.id;
    item.claimedByName = claimItemDto.claimedByName;
    item.claimedByContact = claimItemDto.claimedByContact;
    item.claimDate = new Date();
    item.updatedById = user.id;

    const updatedItem = await this.itemRepository.save(item);

    // Log audit trail with CLAIM action
    await this.auditService.logClaim('items', item.id, oldData, updatedItem, user);

    return this.findOne(updatedItem.id);
  }

  async remove(id: string, user: User): Promise<void> {
    const item = await this.findOne(id);

    // Log audit trail before deletion
    await this.auditService.logDelete('items', item.id, item, user);

    await this.itemRepository.remove(item);
  }

  async markOverdueAsUnclaimed(): Promise<number> {
    const activeStatus = await this.itemStatusRepository.findOne({
      where: { statusName: ItemStatusName.ACTIVE },
    });

    const unclaimedStatus = await this.itemStatusRepository.findOne({
      where: { statusName: ItemStatusName.UNCLAIMED },
    });

    if (!activeStatus || !unclaimedStatus) {
      throw new BadRequestException('Required statuses not found');
    }

    const overdueItems = await this.itemRepository.find({
      where: {
        statusId: activeStatus.id,
        dateDeadlineUnclaimed: LessThan(new Date()),
      },
    });

    for (const item of overdueItems) {
      const oldData = { ...item };
      item.statusId = unclaimedStatus.id;
      item.remarks = item.remarks
        ? `${item.remarks}\n\nMarked as unclaimed on ${new Date().toISOString()}`
        : `Marked as unclaimed on ${new Date().toISOString()}`;

      await this.itemRepository.save(item);

      // Log audit trail - using system user (null) for automated actions
      await this.auditService.logUpdate('items', item.id, oldData, item, null);
    }

    return overdueItems.length;
  }
}
