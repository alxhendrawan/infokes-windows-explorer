import { FolderRepository } from '../repositories/folder.repository';
import { EntryType } from '@prisma/client';

export class FolderService {
  private repository = new FolderRepository();

  async getFullTree() {
    const allEntries = await this.repository.findAll();

    const foldersOnly = allEntries.filter(e => e.type === EntryType.FOLDER);

    return this.buildRecursiveTree(foldersOnly, null);
  }

  async getDirectChildren(parentId: string) {
    return await this.repository.findChildren(parentId);
  }

  private buildRecursiveTree(items: any[], parentId: string | null): any[] {
    return items
      .filter(item => item.parentId === parentId)
      .map(item => ({
        ...item,
        children: this.buildRecursiveTree(items, item.id)
      }));
  }

  async createEntry(data: { name: string, type: 'FOLDER' | 'FILE', parentId: string | null }) {
    return await this.repository.create(data); 
  }

    async rename(id: string, body: { name: string }) {
    return await this.repository.rename(id, body);
  }
  async delete(id: string) {
    return await this.repository.delete(id);
  }
}