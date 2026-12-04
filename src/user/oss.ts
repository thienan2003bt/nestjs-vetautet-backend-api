import { mkdirSync } from 'fs';
import multer from 'multer';

const storage = multer.diskStorage({
  destination: (_request, _file, callback) => {
    try {
      mkdirSync('uploads/avatar', { recursive: true });
      callback(null, 'uploads/avatar');
    } catch (error) {
      callback(error as Error, '');
    }
  },
  filename: (_request, file, callback) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    // Keep the file with its original extension
    const extension = file.originalname.split('.').pop();
    const filename = `${file.fieldname}-${uniqueSuffix}.${extension}`;
    callback(null, filename);
  },
});

export { storage };
