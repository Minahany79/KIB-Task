import { PipeTransform, Injectable, BadRequestException } from '@nestjs/common';

@Injectable()
export class PicturePipe implements PipeTransform {
  private readonly ALLOWED_EXTENSIONS = ['png', 'jpg', 'jpeg'];
  private readonly MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

  transform(file: Express.Multer.File): Express.Multer.File {
    if (!file) {
      throw new BadRequestException('The picture is required');
    }

    const fileExtension = file.originalname.split('.').pop().toLowerCase();
    if (!this.ALLOWED_EXTENSIONS.includes(fileExtension)) {
      throw new BadRequestException(
        `Only ${this.ALLOWED_EXTENSIONS.join(', ')} files are allowed`,
      );
    }

    if (file.size > this.MAX_FILE_SIZE) {
      throw new BadRequestException('File size cannot exceed 5MB');
    }

    return file;
  }
}
