import 'dotenv/config';
import { PrismaClient, TaskPriority, TaskStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.taskComment.deleteMany();
  await prisma.task.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();

  const alice = await prisma.user.create({
    data: {
      email: 'alice@example.com',
      name: 'Alice Johnson',
      passwordHash: 'hashed-password-1'
    }
  });

  const bob = await prisma.user.create({
    data: {
      email: 'bob@example.com',
      name: 'Bob Smith',
      passwordHash: 'hashed-password-2'
    }
  });

  const websiteProject = await prisma.project.create({
    data: {
      name: 'Website Redesign',
      description: 'Refresh the marketing website and improve conversions.',
      ownerId: alice.id
    }
  });

  const mobileProject = await prisma.project.create({
    data: {
      name: 'Mobile App Launch',
      description: 'Prepare the mobile app for public beta release.',
      ownerId: bob.id
    }
  });

  const taskOne = await prisma.task.create({
    data: {
      title: 'Create landing page wireframes',
      description: 'Prepare updated hero, feature, and pricing page wireframes.',
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.HIGH,
      projectId: websiteProject.id,
      assigneeId: alice.id,
      dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7)
    }
  });

  const taskTwo = await prisma.task.create({
    data: {
      title: 'Set up beta tester feedback form',
      description: 'Collect onboarding feedback from the first beta cohort.',
      status: TaskStatus.TODO,
      priority: TaskPriority.MEDIUM,
      projectId: mobileProject.id,
      assigneeId: bob.id,
      dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 14)
    }
  });

  await prisma.taskComment.createMany({
    data: [
      {
        content: 'Initial homepage sketches are ready for review.',
        taskId: taskOne.id,
        authorId: alice.id
      },
      {
        content: 'We should include a field for device type in the feedback form.',
        taskId: taskTwo.id,
        authorId: bob.id
      }
    ]
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
