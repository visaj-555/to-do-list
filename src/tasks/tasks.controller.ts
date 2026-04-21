import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Req,
  Query,
} from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { AuthGuard } from 'src/auth/auth.guard';

@Controller('tasks')
@UseGuards(AuthGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) { }

  // CREATE
  @Post()
  create(@Body() dto: CreateTaskDto, @Req() req) {
    return this.tasksService.create(dto, req.user.userId);
  }

  // GET ALL (with filters)
  @Get()
  findAll(@Query() query, @Req() req) {
    return this.tasksService.findAll(query, req.user.userId);
  }

  // GET ONE
  @Get(':id')
  findOne(@Param('id') id: string, @Req() req) {
    return this.tasksService.findOne(id, req.user.userId);
  }

  // UPDATE
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateTaskDto,
    @Req() req,
  ) {
    return this.tasksService.update(id, dto, req.user.userId);
  }

  // DELETE (soft delete)
  @Delete(':id')
  remove(@Param('id') id: string, @Req() req) {
    return this.tasksService.remove(id, req.user.userId);
  }

  // SHARE TASK
  @Post(':id/share')
  share(
    @Param('id') id: string,
    @Body('email') email: string,
    @Req() req,
  ) {
    return this.tasksService.share(id, email, req.user.userId);
  }
}