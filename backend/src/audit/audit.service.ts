import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog, AuditAction } from './entities/audit-log.entity';
import { User } from '../users/entities/user.entity';

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLog)
    private auditLogRepository: Repository<AuditLog>,
  ) {}

  async logCreate(
    tableName: string,
    recordId: string,
    newValues: any,
    user: User | null,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<AuditLog> {
    const auditLog = this.auditLogRepository.create({
      tableName,
      recordId,
      action: AuditAction.CREATE,
      newValues,
      userId: user?.id || null,
      ipAddress,
      userAgent,
    });

    return this.auditLogRepository.save(auditLog);
  }

  async logUpdate(
    tableName: string,
    recordId: string,
    oldValues: any,
    newValues: any,
    user: User | null,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<AuditLog> {
    // Determine changed fields
    const changedFields = Object.keys(newValues).filter(
      (key) => JSON.stringify(oldValues[key]) !== JSON.stringify(newValues[key]),
    );

    const auditLog = this.auditLogRepository.create({
      tableName,
      recordId,
      action: AuditAction.UPDATE,
      oldValues,
      newValues,
      changedFields,
      userId: user?.id || null,
      ipAddress,
      userAgent,
    });

    return this.auditLogRepository.save(auditLog);
  }

  async logDelete(
    tableName: string,
    recordId: string,
    oldValues: any,
    user: User | null,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<AuditLog> {
    const auditLog = this.auditLogRepository.create({
      tableName,
      recordId,
      action: AuditAction.DELETE,
      oldValues,
      userId: user?.id || null,
      ipAddress,
      userAgent,
    });

    return this.auditLogRepository.save(auditLog);
  }

  async logClaim(
    tableName: string,
    recordId: string,
    oldValues: any,
    newValues: any,
    user: User | null,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<AuditLog> {
    const auditLog = this.auditLogRepository.create({
      tableName,
      recordId,
      action: AuditAction.CLAIM,
      oldValues,
      newValues,
      userId: user?.id || null,
      ipAddress,
      userAgent,
    });

    return this.auditLogRepository.save(auditLog);
  }

  async findByRecordId(
    tableName: string,
    recordId: string,
  ): Promise<AuditLog[]> {
    return this.auditLogRepository.find({
      where: { tableName, recordId },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }

  async findAll(
    limit: number = 100,
    offset: number = 0,
  ): Promise<AuditLog[]> {
    return this.auditLogRepository.find({
      relations: ['user'],
      order: { createdAt: 'DESC' },
      take: limit,
      skip: offset,
    });
  }
}
