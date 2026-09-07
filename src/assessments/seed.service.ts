import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AssessmentTemplate } from './entities';
import { ContentService } from '../content/content.service';
@Injectable()
export class SeedService implements OnModuleInit {
  constructor(@InjectRepository(AssessmentTemplate) private templates: Repository<AssessmentTemplate>, private content: ContentService) {}
  async onModuleInit() {
    await this.content.seed();
    const slots = [
      { id: 'front-standing', captureType: 'front_standing' as const, label: 'Tampak depan', instruction: 'Berdiri menghadap kamera dengan seluruh tubuh terlihat.', exampleImageUrl: '/assets/capture-guides/front-standing.jpg', required: true, order: 1 },
      { id: 'left-standing', captureType: 'left_standing' as const, label: 'Tampak samping kiri', instruction: 'Berdiri dari sisi kiri, kepala hingga kaki terlihat jelas.', exampleImageUrl: '/assets/capture-guides/left-standing.jpg', required: true, order: 2 },
      { id: 'right-standing', captureType: 'right_standing' as const, label: 'Tampak samping kanan', instruction: 'Berdiri dari sisi kanan, kepala hingga kaki terlihat jelas.', exampleImageUrl: '/assets/capture-guides/right-standing.jpg', required: true, order: 3 },
      { id: 'side-seated', captureType: 'side_seated' as const, label: 'Duduk dari samping', instruction: 'Duduk di setup kerja normal; kepala, monitor, punggung, lutut, dan kaki terlihat.', exampleImageUrl: '/assets/capture-guides/side-seated.jpg', required: true, order: 4 },
    ];
    const existing = await this.templates.findOne({ where: { name: 'Desk ergonomics v1' } });
    if (existing) await this.templates.save(Object.assign(existing, { slots, active: true, version: 2 }));
    else await this.templates.save(this.templates.create({ name: 'Desk ergonomics v1', active: true, slots }));
  }
}
