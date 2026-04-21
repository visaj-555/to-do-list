import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/common/database/prisma.service';

@Injectable()
export class TasksService {
  constructor(private prisma: PrismaService) { }

  async create(dto, userId: string) {
    return this.prisma.task.create({
      data: {
        ...dto,
        userId,
      },
    });
  }

  async findAll(query, userId: string) {
    const { status, priority, overdue } = query;

    const sharedTasks = await this.prisma.taskShares.findMany({
      where: { sharedWithUserId: userId },
      select: { taskId: true },
    });

    const sharedTaskIds = sharedTasks.map((t) => t.taskId);

    return this.prisma.task.findMany({
      where: {
        deletedAt: null,

        OR: [{ userId }, { id: { in: sharedTaskIds } }],

        ...(status && { status: status.toUpperCase() }),
        ...(priority && { priority: priority.toUpperCase() }),

        ...(overdue === 'true' && {
          dueDate: { lt: new Date() },
        }),
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, userId: string) {
    const task = await this.prisma.task.findFirst({
      where: {
        id,
        deletedAt: null,
        OR: [{ userId }],
      },
    });

    if (!task) throw new NotFoundException('Task not found');

    return task;
  }

  async update(id: string, dto, userId: string) {
    const task = await this.prisma.task.findFirst({
      where: { id, userId },
    });

    if (!task) {
      throw new ForbiddenException(
        'You do not have permission to update this task',
      );
    }

    return this.prisma.task.update({
      where: { id },
      data: {
        ...dto,
        ...(dto.status && { status: dto.status.toUpperCase() }),
        ...(dto.priority && { priority: dto.priority.toUpperCase() }),
        updatedAt: new Date(),
      },
    });
  }

  async remove(id: string, userId: string) {
    const task = await this.prisma.task.findFirst({
      where: { id, userId },
    });

    if (!task) {
      throw new ForbiddenException('Not allowed');
    }

    return this.prisma.task.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async share(taskId: string, email: string, userId: string) {
    const user = await this.prisma.auth.findUnique({
      where: { email },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const task = await this.prisma.task.findFirst({
      where: {
        id: taskId,
        userId,
      },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return this.prisma.taskShares.create({
      data: {
        taskId,
        sharedWithUserId: user.id,
        sharedByUserId: userId,
      },
    });
  }
}