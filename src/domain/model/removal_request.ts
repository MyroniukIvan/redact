import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { OptOutMethod } from './broker';
import { Finding } from './finding';

export enum RemovalState {
  QUEUED = 'QUEUED',
  SUBMITTED = 'SUBMITTED',
  CONFIRMED = 'CONFIRMED',
  FAILED = 'FAILED',
}

@Entity('removal_request')
export class RemovalRequest {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  findingId: string;

  @ManyToOne(() => Finding, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'findingId' })
  finding: Finding;

  @Column({ type: 'enum', enum: OptOutMethod })
  method: OptOutMethod;

  @Column({ type: 'enum', enum: RemovalState, default: RemovalState.QUEUED })
  state: RemovalState;

  @Column({ default: 0 })
  attempts: number;

  @Column({ type: 'text', nullable: true })
  lastError?: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
