import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(userId: number) {
    return this.prisma.task.findMany({
      where: { userId },
      orderBy: { id: 'desc' },
      select: {
        id: true,
        title: true,
        completed: true,
        userId: true,
      },
    });
  }

  create(userId: number, data: CreateTaskDto) {
    return this.prisma.task.create({
      data: {
        title: data.title,
        completed: data.completed ?? false,
        userId,
      },
      select: {
        id: true,
        title: true,
        completed: true,
        userId: true,
      },
    });
  }

  async update(userId: number, id: number, data: UpdateTaskDto) {
    await this.findOneForUser(userId, id);

    return this.prisma.task.update({
      where: { id },
      data: {
        title: data.title,
        completed: data.completed,
      },
      select: {
        id: true,
        title: true,
        completed: true,
        userId: true,
      },
    });
  }

  async remove(userId: number, id: number) {
    await this.findOneForUser(userId, id);
    await this.prisma.task.delete({
      where: { id },
    });

    return { message: 'Task deleted' };
  }

  private async findOneForUser(userId: number, id: number) {
    const task = await this.prisma.task.findFirst({
      where: { id, userId },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return task;
  }
}
