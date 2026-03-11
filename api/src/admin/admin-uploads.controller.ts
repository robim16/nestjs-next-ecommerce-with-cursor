import {
  Controller,
  Post,
  UseGuards,
  UseInterceptors,
  UploadedFiles,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { v2 as cloudinary } from 'cloudinary';

@Controller('admin/uploads')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.SUPER_ADMIN)
export class AdminUploadsController {
  constructor() {
    // cloudinary will read configuration from CLOUDINARY_URL env variable
    cloudinary.config({
      secure: true,
    });
  }

  @Post('images')
  @UseInterceptors(FilesInterceptor('files', 10))
  async uploadImages(@UploadedFiles() files: { buffer: Buffer }[]) {
    if (!files || files.length === 0) {
      return { urls: [] };
    }

    const uploads = await Promise.all(
      files.map(
        (file) =>
          new Promise<any>((resolve, reject) => {
            const upload = cloudinary.uploader.upload_stream(
              {
                folder: 'products',
              },
              (error, result) => {
                if (error || !result) {
                  return reject(error ?? new Error('Upload failed'));
                }
                resolve(result);
              },
            );
            upload.end(file.buffer);
          }),
      ),
    );

    const urls = uploads.map((u) => u.secure_url);
    return { urls };
    //al momento de crear un producto, se debe subir las imagenes al cloudinary y obtener las urls. Las urls
    //se deben guardar en el campo images del producto.
  }
}

