import { PrismaClient, EntryType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.entry.deleteMany();

  const rootFolder = await prisma.entry.create({
    data: { name: 'My Drive', type: EntryType.FOLDER },
  });

  const work = await prisma.entry.create({
    data: { name: 'Work', type: EntryType.FOLDER, parentId: rootFolder.id },
  });

  const photos = await prisma.entry.create({
    data: { name: 'Photos', type: EntryType.FOLDER, parentId: rootFolder.id },
  });

  const projectA = await prisma.entry.create({
    data: { name: 'Project Alpha', type: EntryType.FOLDER, parentId: work.id },
  });

  const design = await prisma.entry.create({
    data: { name: 'Design Assets', type: EntryType.FOLDER, parentId: projectA.id },
  });

  await prisma.entry.createMany({
    data: [
      { name: 'logo.png', type: EntryType.FILE, parentId: design.id },
      { name: 'proposal.docx', type: EntryType.FILE, parentId: projectA.id },
      { name: 'budget.xlsx', type: EntryType.FILE, parentId: work.id },
      { name: 'vacation.jpg', type: EntryType.FILE, parentId: photos.id },
      { name: 'readme.txt', type: EntryType.FILE, parentId: null }, 
    ],
  });

}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });