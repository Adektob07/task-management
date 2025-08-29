import { Module } from "@nestjs/common";
import { TasksController } from './tasks.controller';
import { TaskService } from "./tasks.service";
import { TypeOrmModule } from '@nestjs/typeorm';
import { Task } from "./tasks.entity";
import { AuthModule } from "src/auth/auth.module";

@Module({
  imports: [ 
    TypeOrmModule.forFeature([Task]),
    AuthModule 
],
  controllers: [ TasksController ],
  providers: [ TaskService ],
})

export class TasksModule {};