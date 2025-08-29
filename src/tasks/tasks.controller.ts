import { Body, Controller, Get, Post, Param, Delete, Patch, Query, UsePipes, ValidationPipe, ParseIntPipe, UseGuards, Logger } from '@nestjs/common';
import { TaskService } from './tasks.service';
import { createTaskDto } from './dto/create-task.dto';
import { GetTaskFilterDto } from './dto/get-task-filter.dto';
import { Task } from './tasks.entity';
import { TaskStatus } from './tasks-status.enum';
import { AuthGuard } from '@nestjs/passport';
import { User } from 'src/auth/user.entity';
import { GetUser } from 'src/auth/get-user.decorator';

@Controller('tasks')
@UseGuards(AuthGuard())
export class TasksController {
    private logger = new Logger('TasksController')
    constructor(private taskService: TaskService) {}

    @Get() 
    getTasks(
        @Query(ValidationPipe) filterDto: GetTaskFilterDto,
        @GetUser() user: User
    ): Promise<Task[]> {
        this.logger.verbose(`User ${user.username} retrieving all task ${JSON.stringify(filterDto)}`)
        return this.taskService.getAllTasks(filterDto, user);
    }

    @Get('/:id')
    getTaskById(
        @Param('id', ParseIntPipe) id: number, 
        @GetUser() user: User): Promise<Task> {
        return this.taskService.getTaskById(id, user);
    };

    @Post()
    @UsePipes(ValidationPipe) //use validator
    createTask(
        @Body() createTaskDto: createTaskDto,
        @GetUser() user: User
        ): Promise<Task> {
            return this.taskService.createTask(createTaskDto, user)
    };

    @Delete('/:id')
    deleteTask(
        @Param('id', ParseIntPipe) id: number,
        @GetUser() user:User
    ): Promise<void> {
        return this.taskService.deleteTask(id, user);
    }

    @Patch('/:id/edit')
    updateTaskStatus(
        @Param('id', ParseIntPipe) id: number,
        @Body('status') status: TaskStatus,
        @Body() createTaskDto: createTaskDto,
        @GetUser() user: User
        ): Promise<Task> {
        return this.taskService.updateTask(id, status, createTaskDto, user);
    }
}
