import { Injectable, InternalServerErrorException, Logger, NotFoundException } from "@nestjs/common";
import { createTaskDto } from "./dto/create-task.dto";
import { GetTaskFilterDto } from "./dto/get-task-filter.dto";
import { InjectRepository } from '@nestjs/typeorm';
import { Task } from "./tasks.entity";
import { Repository } from "typeorm";
import { CreateTaskParams } from "src/utils/types";
import { TaskStatus } from "./tasks-status.enum";
import { User } from "src/auth/user.entity";

@Injectable()
export class TaskService {
    constructor(
        @InjectRepository(Task)
        // private logger = new Logger('TaskService'), 
        private taskResipotary: Repository<Task>
    ) {}

        async getAllTasks(filterDto: GetTaskFilterDto, user: User): Promise<Task[]> {
            const { search, status } = filterDto;

            const query = this.taskResipotary.createQueryBuilder('task');

            query.where('task.userId = :userId', {userId: user.id});

            if(status) {
                query.andWhere('task.status = :status', { status });
            }
            if(search) {
                query.andWhere('(task.title LIKE :search OR task.description LIKE :search)', 
                { search: `%${search}%`});
            };
            try{
                const tasks = await query.getMany();
                return tasks;
            } catch (error) {
                // this.logger.error(`Failed to fetch task for user ${user.username}. Filters: ${JSON.stringify(filterDto)}`, error.stack);
                throw new InternalServerErrorException();
            };
            
        };

        async getTaskById(
            id: number, 
            user: User,
        ): Promise<Task> {
            const task = await this.taskResipotary.findOne({ where: ( { id, user }) });

            if(!task) {
                throw new NotFoundException('No user with id found!')
            };

            return task;
        }


        async createTask(taskParams: CreateTaskParams, user: User): Promise<Task> {
            // const newTask = this.taskResipotary.create({...taskParams});
            // return this.taskResipotary.save(newTask);
            const { title, description } = taskParams;

            const newTask = new Task()
                newTask.title = title;
                newTask.description = description;
                newTask.user = user;
                newTask.status = TaskStatus.OPEN;
                await newTask.save();

                delete newTask.user;
                return newTask;

        }

        async deleteTask(
            id: number,
            user: User
        ): Promise<void> {
            // const task = await this.getTaskById(id, user);
            // if(!task) {
            //     throw new NotFoundException('Task with Id number not found');
            // }
            // task.remove();
            const task = await this.taskResipotary.delete({id});

            if(task.affected === 0) {
                throw new NotFoundException('Task with Id number not found')
            };
        };

        async updateTask(
            id: number, 
            status: TaskStatus, 
            createTaskDto: createTaskDto,
            user: User,
        ): Promise<Task> {
            const { title, description } = createTaskDto;

            // const task = await this.taskResipotary.findOneBy({id})
            const task = await this.getTaskById(id, user);
            task.title = title;
            task.description = description;
            task.status = status

            await task.save();
            return task;

        }; 

};