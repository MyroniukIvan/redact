import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export enum OptOutMethod {
  FORM = 'FORM',
  EMAIL = 'EMAIL',
  AUTO = 'AUTO',
}

@Entity('broker')
export class Broker {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  key: string;

  @Column()
  name: string;

  @Column()
  baseUrl: string;

  @Column({ type: 'enum', enum: OptOutMethod })
  optOutMethod: OptOutMethod;

  @Column({ default: true })
  automatable: boolean;
}
