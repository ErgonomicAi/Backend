import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { User } from '../auth/user.entity';

export type JobStatus = 'pending' | 'processing' | 'completed' | 'failed';
export type CaptureType = 'front_standing' | 'left_standing' | 'right_standing' | 'side_seated';
export interface CaptureSlot { id: string; captureType: CaptureType; label: string; instruction: string; exampleImageUrl?: string; required: boolean; order: number; }
@Entity('assessment_templates')
export class AssessmentTemplate {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column() name!: string;
  @Column({ default: 1 }) version!: number;
  @Column({ default: true }) active!: boolean;
  @Column('json') slots!: CaptureSlot[];
  @UpdateDateColumn() updatedAt!: Date;
}
@Entity('analysis_jobs')
export class AnalysisJob {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @ManyToOne(() => User, { nullable: false }) user!: User;
  @ManyToOne(() => AssessmentTemplate, { nullable: false }) template!: AssessmentTemplate;
  @Column({ default: 'pending' }) status!: JobStatus;
  @Column('json') photos!: { slotId: string; captureType: CaptureType; storageKey: string; mimeType: string }[];
  @Column('json', { nullable: true }) result?: object;
  @Column({ nullable: true }) error?: string;
  @Column({ nullable: true }) modelVersion?: string;
  @CreateDateColumn() createdAt!: Date;
  @UpdateDateColumn() updatedAt!: Date;
}
