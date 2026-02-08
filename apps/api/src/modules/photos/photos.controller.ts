import { Controller, Get, Post, Patch, Param, Body, UseGuards, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiConsumes } from '@nestjs/swagger';
import { PhotosService } from './photos.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { v4 as uuidv4 } from 'uuid';
import { extname } from 'path';

@ApiTags('Photos')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('photos')
export class PhotosController {
  constructor(private photosService: PhotosService) {}

  @Post('upload')
  @ApiOperation({ summary: 'Upload photo' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: process.env.UPLOAD_DIR || './uploads',
        filename: (_req, file, cb) => {
          const name = uuidv4() + extname(file.originalname);
          cb(null, name);
        },
      }),
      limits: { fileSize: 10 * 1024 * 1024 },
    }),
  )
  async upload(
    @UploadedFile() file: Express.Multer.File,
    @Body('taskId') taskId: string,
    @Body('checklistItemId') checklistItemId: string,
    @Body('caption') caption: string,
    @CurrentUser('id') userId: string,
  ) {
    const url = `/uploads/${file.filename}`;
    return this.photosService.upload({
      url,
      taskId: taskId || undefined,
      checklistItemId: checklistItemId || undefined,
      uploadedById: userId,
      caption: caption || undefined,
    });
  }

  @Get('task/:taskId')
  @ApiOperation({ summary: 'Get photos for a task' })
  findByTask(@Param('taskId') taskId: string) {
    return this.photosService.findByTask(taskId);
  }

  @Patch(':id/verify')
  @ApiOperation({ summary: 'Verify photo (approve/reject)' })
  verify(
    @Param('id') id: string,
    @Body('isVerified') isVerified: boolean,
    @Body('verificationNote') verificationNote?: string,
  ) {
    return this.photosService.verify(id, isVerified, verificationNote);
  }
}
