import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { User } from './user.entity';

@Entity('consents')
export class Consent {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @ManyToOne(() => User, { nullable: false }) user!: User;
  @Column() documentVersion!: string;
  @Column({ default: true }) photoStorageAccepted!: boolean;
  @CreateDateColumn() acceptedAt!: Date;
}
