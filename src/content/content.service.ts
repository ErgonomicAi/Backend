import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ContentItem, ContentKind } from './content.entity';

@Injectable()
export class ContentService {
  constructor(@InjectRepository(ContentItem) private content: Repository<ContentItem>) {}
  list(kind: ContentKind, limit?: number) { return this.content.find({ where: { kind, published: true }, order: { featured: 'DESC', sortOrder: 'ASC', createdAt: 'DESC' }, take: limit }); }
  all() { return this.content.find({ order: { kind: 'ASC', sortOrder: 'ASC', createdAt: 'DESC' } }); }
  async get(id: string) { const item = await this.content.findOneBy({ id, published: true }); if (!item) throw new NotFoundException('Konten tidak ditemukan'); return item; }
  create(data: Partial<ContentItem>) { return this.content.save(this.content.create(data)); }
  async update(id: string, data: Partial<ContentItem>) { const item = await this.content.findOneBy({ id }); if (!item) throw new NotFoundException('Konten tidak ditemukan'); return this.content.save(Object.assign(item, data)); }
  async seed() {
    if (await this.content.count()) return;
    await this.content.save([
      this.content.create({ kind: 'tip', title: 'Atur layar sejajar mata', excerpt: 'Posisi layar yang tepat membantu mengurangi ketegangan leher.', category: 'Monitor', thumbnailUrl: '/assets/capture-guides/eye-level.jpg', featured: true, sortOrder: 1 }),
      this.content.create({ kind: 'tip', title: 'Jaga bahu tetap rileks', excerpt: 'Hindari mengangkat bahu saat menggunakan keyboard dan mouse.', category: 'Postur', thumbnailUrl: '/assets/capture-guides/keyboard.jpg', sortOrder: 2 }),
      this.content.create({ kind: 'tip', title: 'Ambil jeda aktif', excerpt: 'Berdiri dan lakukan peregangan ringan setiap 30–60 menit.', category: 'Kebiasaan', sortOrder: 3 }),
      this.content.create({ kind: 'article', title: 'Membangun setup kerja yang lebih ergonomis', excerpt: 'Empat penyesuaian sederhana untuk kenyamanan saat bekerja.', body: 'Mulailah dari posisi layar, kursi, keyboard, dan kaki. Perubahan kecil yang konsisten membantu tubuh tetap nyaman saat bekerja.', category: 'Ergonomi', thumbnailUrl: '/assets/capture-guides/side-seated.jpg', readingMinutes: 4, featured: true, sortOrder: 1 }),
      this.content.create({ kind: 'article', title: 'Mengapa postur duduk perlu diperiksa berkala?', excerpt: 'Postur berubah mengikuti kebiasaan kerja dan setup meja.', body: 'Pemeriksaan berkala membantu Anda menyadari perubahan posisi tubuh dan melakukan penyesuaian sebelum rasa tidak nyaman berulang.', category: 'Postur', readingMinutes: 3, sortOrder: 2 }),
    ]);
  }
}
