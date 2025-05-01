import { Injectable } from '@nestjs/common';
import * as path from 'path';
import * as fs from 'fs';

@Injectable()
export class FileService {
  async saveFile(
    file: Express.Multer.File,
    directory: string,
    fileName: string,
  ): Promise<string> {
    const fileExt = path.extname(file.originalname);
    const finalFileName = `${fileName}${fileExt}`;
    const relativePath = path.join(directory, finalFileName);
    const absolutePath = path.join(process.cwd(), relativePath);

    // Ensure directory exists
    const dir = path.dirname(absolutePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    // Write file
    fs.writeFileSync(absolutePath, file.buffer);

    return relativePath;
  }

  async deleteFile(filePath: string): Promise<void> {
    if (!filePath) return;

    const absolutePath = path.join(process.cwd(), filePath);
    if (fs.existsSync(absolutePath)) {
      fs.unlinkSync(absolutePath);
    }
  }
}
