import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { Campus } from '../../campuses/entities/campus.entity';
import { ItemStatus } from './item-status.entity';
import { User } from '../../users/entities/user.entity';
import { ItemImage } from './item-image.entity';

@Entity('items')
export class Item {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ name: 'date_found', type: 'date' })
  dateFound: Date;

  @Column({ name: 'turnover_person_name' })
  turnoverPersonName: string;

  @ManyToOne(() => Campus, (campus) => campus.items)
  @JoinColumn({ name: 'campus_id' })
  campus: Campus;

  @Column({ name: 'campus_id' })
  campusId: string;

  @ManyToOne(() => ItemStatus, (status) => status.items)
  @JoinColumn({ name: 'status_id' })
  status: ItemStatus;

  @Column({ name: 'status_id' })
  statusId: string;

  @Column({ name: 'date_deadline_unclaimed', type: 'date' })
  dateDeadlineUnclaimed: Date;

  @Column({ type: 'text', nullable: true })
  remarks: string;

  @Column({ name: 'claimed_by_name', nullable: true })
  claimedByName: string;

  @Column({ name: 'claimed_by_contact', nullable: true })
  claimedByContact: string;

  @Column({ name: 'claim_date', type: 'timestamp', nullable: true })
  claimDate: Date;

  @ManyToOne(() => User, (user) => user.createdItems)
  @JoinColumn({ name: 'created_by' })
  createdBy: User;

  @Column({ name: 'created_by' })
  createdById: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'updated_by' })
  updatedBy: User;

  @Column({ name: 'updated_by', nullable: true })
  updatedById: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => ItemImage, (image) => image.item, { cascade: true })
  images: ItemImage[];
}
