import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Request } from 'express';
import { JwtAuthGuard } from '../user/jwt-auth.guard';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TasksService } from './tasks.service';

type AuthRequest = Request & {
  user: {
    sub: number;
    email: string;
  };
};

@UseGuards(JwtAuthGuard)
@ApiTags('tasks')
@ApiBearerAuth()
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @ApiOperation({ summary: 'List current user tasks' })
  @Get()
  findAll(@Req() request: AuthRequest) {
    return this.tasksService.findAll(request.user.sub);
  }

  @ApiOperation({ summary: 'Create task for current user' })
  @ApiBody({ type: CreateTaskDto })
  @Post()
  create(@Req() request: AuthRequest, @Body() body: CreateTaskDto) {
    return this.tasksService.create(request.user.sub, body);
  }

  @ApiOperation({ summary: 'Update current user task' })
  @ApiBody({ type: UpdateTaskDto })
  @Patch(':id')
  update(
    @Req() request: AuthRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateTaskDto,
  ) {
    return this.tasksService.update(request.user.sub, id, body);
  }

  @ApiOperation({ summary: 'Delete current user task' })
  @Delete(':id')
  remove(@Req() request: AuthRequest, @Param('id', ParseIntPipe) id: number) {
    return this.tasksService.remove(request.user.sub, id);
  }
}
