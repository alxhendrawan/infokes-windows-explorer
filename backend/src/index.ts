import { Elysia, file, t } from 'elysia';
import { cors } from '@elysiajs/cors'; 
import { FolderService } from './services/folder.service';
import db from './helper/db';

const folderService = new FolderService();

const app = new Elysia()
  .use(cors()) 
  .group('/api/v1', app => app

    .get('/folders', async () => {
      return await folderService.getFullTree();
    })

    .get('/folders/:id/children', async ({ params: { id } }) => {
      return await folderService.getDirectChildren(id);
    })

    .post('/entries', async ({ body }) => {
      return await folderService.createEntry(body);
    }, {
      body: t.Object({
        name: t.String(),
        type: t.String(),
        parentId: t.Nullable(t.String())
      })
    })

    .post('/upload', async ({ body, set }) => {
      const { file, parentId } = body;

      const path = `./uploads/${file.name}`;
      await Bun.write(path, file);

      return await folderService.createEntry({
        name: file.name,
        type: 'FILE',
        parentId: parentId || null
      });
    }, {
      body: t.Object({
        file: t.File(),
        parentId: t.Nullable(t.String())
      })
    })

    .patch('/api/v1/entries/:id', async ({ params: { id }, body }) => {
      return await folderService.rename(id, body);
    }, {
      body: t.Object({
        name: t.String()
      })
    })

    .delete('/api/v1/entries/:id', async ({ params: { id } }) => {
      return await folderService.delete(id);
    })
  )


  .listen(3000);

console.log(`Elysia is running at ${app.server?.hostname}:${app.server?.port}`);