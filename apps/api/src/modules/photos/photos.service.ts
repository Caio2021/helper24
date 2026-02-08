import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class PhotosService {
  constructor(private prisma: PrismaService) {}

  async upload(data: { url: string; taskId?: string; checklistItemId?: string; uploadedById: string; caption?: string }) {
    return this.prisma.photo.create({ data });
  }

  async findByTask(taskId: string) {
    return this.prisma.photo.findMany({
      where: { taskId },
      include: { uploadedBy: { select: { id: true, firstName: true, lastName: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async verify(id: string, isVerified: boolean, verificationNote?: string) {
    const photo = await this.prisma.photo.findUnique({ where: { id } });
    if (!photo) throw new NotFoundException('Photo not found');
    return this.prisma.photo.update({
      where: { id },
      data: { isVerified, verificationNote },
    });
  }
}
