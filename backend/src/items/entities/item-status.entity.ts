import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  OneToMany,
} from 'typeorm';
import { Item } from './item.entity';

export enum ItemStatusName {
  ACTIVE = 'active',
  CLAIMED = 'claimed',
  UNCLAIMED = 'unclaimed',
  DONATED = 'donated',
}

@Entity('item_statuses')
export class ItemStatus {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'status_name', unique: true })
  statusName: ItemStatusName;

  @Column({ type: 'text', nullable: true })
  description: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @OneToMany(() => Item, (item) => item.status)
  items: Item[];
}
