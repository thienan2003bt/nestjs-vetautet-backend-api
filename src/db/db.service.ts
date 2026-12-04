import { Inject, Injectable } from '@nestjs/common';
import { access, readFile, writeFile } from 'fs/promises';

@Injectable()
export class DbService {
  @Inject('OPTIONS')
  private readonly options: { path: string };

  async write(object: Record<string, any>): Promise<void> {
    await writeFile(this.options.path, JSON.stringify(object || []), {
      encoding: 'utf-8',
    });
  }

  async read(): Promise<Record<string, any>> {
    const filePath = this.options.path;
    try {
      await access(filePath);
      const data = await readFile(filePath, { encoding: 'utf-8' });
      return JSON.parse(data);
    } catch (error) {
      await this.write([]);
      return [];
    }
  }
}
