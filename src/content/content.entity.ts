import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

export type ContentKind = 'tip' | 'article';
@Entity('content_items')
export class ContentItem {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column() kind!: ContentKind;
  @Column() title!: string;
  @Column({ nullable: true }) excerpt?: string;
  @Column('text', { nullable: true }) body?: string;
  @Column({ nullable: true }) category?: string;
  @Column({ nullable: true }) thumbnailUrl?: string;
  @Column({ default: 3 }) readingMinutes!: number;
  @Column({ default: false }) featured!: boolean;
  @Column({ default: true }) published!: boolean;
  @Column({ default: 0 }) sortOrder!: number;
  @CreateDateColumn() createdAt!: Date;
  @UpdateDateColumn() updatedAt!: Date;
}
