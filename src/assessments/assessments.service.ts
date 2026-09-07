import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import axios from 'axios';
import FormData from 'form-data';
import { Repository } from 'typeorm';
import { StorageService } from '../storage/storage.service';
import { AssessmentTemplate, AnalysisJob, CaptureSlot } from './entities';

const supportedCaptures = new Set(['front_standing', 'left_standing', 'right_standing', 'side_seated']);
@Injectable()
export class AssessmentsService {
  constructor(@InjectRepository(AssessmentTemplate) private templates: Repository<AssessmentTemplate>, @InjectRepository(AnalysisJob) private jobs: Repository<AnalysisJob>, private storage: StorageService, private config: ConfigService) {}
  async activeTemplate() { const template = await this.templates.findOne({ where: { active: true }, order: { updatedAt: 'DESC' } }); if (!template) throw new NotFoundException('No active assessment template'); return template; }
  async listTemplates() { return this.templates.find({ order: { updatedAt: 'DESC' } }); }
  async updateTemplate(id: string, data: Partial<AssessmentTemplate>) {
    const template = await this.templates.findOneBy({ id }); if (!template) throw new NotFoundException('Template not found');
    if (data.slots) this.validateSlots(data.slots); if (data.active) await this.templates.update({ id: template.id }, { active: false });
    return this.templates.save(Object.assign(template, data, { version: template.version + 1 }));
  }
  async createJob(userId: string, templateId: string, slotIds: string[], files: Express.Multer.File[]) {
    const template = await this.templates.findOneBy({ id: templateId }); if (!template || !template.active) throw new BadRequestException('Template is not active');
    if (slotIds.length !== files.length) throw new BadRequestException('Each file must have a slot id');
    const assigned = slotIds.map((slotId, index) => ({ slot: template.slots.find(x => x.id === slotId), file: files[index] }));
    if (assigned.some(x => !x.slot)) throw new BadRequestException('Unknown template slot');
    for (const required of template.slots.filter(x => x.required)) if (!slotIds.includes(required.id)) throw new BadRequestException(`Missing required photo: ${required.label}`);
    const photos = await Promise.all(assigned.map(async ({ slot, file }) => { const stored = await this.storage.save(file!, userId); return { slotId: slot!.id, captureType: slot!.captureType, storageKey: stored.key, mimeType: stored.mimetype, buffer: stored.buffer }; }));
    const job = await this.jobs.save(this.jobs.create({ user: { id: userId } as any, template, photos: photos.map(({ buffer, ...photo }) => photo) }));
    void this.process(job.id, photos.map(({ slotId, captureType, mimeType, buffer }) => ({ slotId, captureType, mimeType, buffer })));
    return job;
  }
  async getJob(userId: string, id: string) { const job = await this.jobs.findOne({ where: { id }, relations: { user: true, template: true } }); if (!job || job.user.id !== userId) throw new NotFoundException('Analysis not found'); return job; }
  async history(userId: string) { return this.jobs.find({ where: { user: { id: userId } }, order: { createdAt: 'DESC' }, relations: { template: true } }); }
  async homeSummary(userId: string) {
    const jobs = await this.jobs.find({ where: { user: { id: userId }, status: 'completed' }, order: { createdAt: 'DESC' } });
    const scores = jobs.map((job: any) => Number(job.result?.score)).filter(Number.isFinite);
    const month = new Date(); month.setDate(1); month.setHours(0, 0, 0, 0);
    return { latestAnalysis: jobs[0] ?? null, averageScore: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null, totalAnalyses: jobs.length, thisMonth: jobs.filter(job => job.createdAt >= month).length };
  }
  private async process(id: string, photos: { slotId: string; captureType: string; mimeType: string; buffer: Buffer }[]) {
    await this.jobs.update(id, { status: 'processing' });
    try {
      const form = new FormData();
      form.append('metadata', JSON.stringify(photos.map(({ slotId, captureType }) => ({ slotId, captureType }))));
      photos.forEach((photo) => form.append('photos', photo.buffer, { filename: `${photo.slotId}.jpg`, contentType: photo.mimeType }));
      const { data } = await axios.post(`${this.config.get('AI_SERVICE_URL', 'http://localhost:8000')}/v1/analyze`, form, { headers: form.getHeaders(), timeout: 120000 });
      await this.jobs.update(id, { status: 'completed', result: data, modelVersion: data.modelVersion });
    } catch (error) { await this.jobs.update(id, { status: 'failed', error: axios.isAxiosError(error) ? (error.response?.data?.detail ?? error.message) : 'AI processing failed' }); }
  }
  private validateSlots(slots: CaptureSlot[]) {
    if (!slots.length || new Set(slots.map(x => x.id)).size !== slots.length) throw new BadRequestException('Template slots must have unique ids');
    for (const slot of slots) if (!supportedCaptures.has(slot.captureType)) throw new BadRequestException(`Unsupported capture type: ${slot.captureType}`);
  }
}
