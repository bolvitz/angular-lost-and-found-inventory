import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ItemsService } from './items.service';
import { ItemsController } from './items.controller';
import { ItemsTasksService } from './tasks/items.tasks';
import { Item } from './entities/item.entity';
import { ItemStatus } from './entities/item-status.entity';
import { ItemImage } from './entities/item-image.entity';
import { AuditModule } from '../audit/audit.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Item, ItemStatus, ItemImage]),
    AuditModule,
  ],
  controllers: [ItemsController],
  providers: [ItemsService, ItemsTasksService],
  exports: [ItemsService],
})
export class ItemsModule {}
