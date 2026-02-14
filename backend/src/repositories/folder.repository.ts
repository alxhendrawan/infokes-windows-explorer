import db from '../helper/db'

export class FolderRepository {
  async findAll() {
    return await db.entry.findMany({
      orderBy: { name: 'asc' }
    })
  }

  async findChildren(parentId: string) {
    return await db.entry.findMany({
      where: { parentId },
      orderBy: { name: 'asc' }
    })
  }

  async create(data: { name: string; type: 'FOLDER' | 'FILE'; parentId: string | null }) {
    return await db.entry.create({
      data: {
        name: data.name,
        type: data.type,
        parentId: data.parentId
      }
    })
  }

  async rename(id: string, body: { name: string }) {
    return await db.entry.update({
      where: { id },
      data: { name: body.name }
    });
  }
  async delete(id: string) {
    return await db.entry.delete({
      where: { id }
    });
  }

}