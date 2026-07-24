import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { Broker } from './broker';
import { Identity } from './identity';

export enum FindingStatus {
  EXPOSED = 'EXPOSED',
  REMOVING = 'REMOVING',
  REMOVED = 'REMOVED',
  REAPPEARED = 'REAPPEARED',
}

@Entity('finding')
@Index(['identityId', 'brokerId', 'externalProfileId'], { unique: true })
export class Finding {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  identityId: string;

  @ManyToOne(() => Identity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'identityId' })
  identity: Identity;

  @Column('uuid')
  brokerId: string;

  @ManyToOne(() => Broker, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'brokerId' })
  broker: Broker;

  @Column()
  externalProfileId: string;

  @Column()
  profileUrl: string;

  @Column({ type: 'jsonb', default: () => "'{}'" })
  matchedFields: Record<string, unknown>;

  @Column({ type: 'enum', enum: FindingStatus, default: FindingStatus.EXPOSED })
  status: FindingStatus;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
