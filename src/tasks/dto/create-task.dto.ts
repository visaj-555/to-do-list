import {
    IsString,
    IsEnum,
    IsOptional,
    MinLength,
    MaxLength,
    IsDate,
} from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { Priority, Status } from 'src/generated/prisma/enums';

export class CreateTaskDto {
    @IsString()
    @MinLength(2, { message: 'Title too short' })
    @MaxLength(100, { message: 'Title too long' })
    title!: string;

    @IsOptional()
    @IsString()
    @MaxLength(500, { message: 'Description too long' })
    description?: string;

    @IsOptional()
    @IsEnum(Status, { message: 'Invalid status' })
    @Transform(({ value }) => value?.toUpperCase())
    status?: Status;

    @IsOptional()
    @IsEnum(Priority, { message: 'Invalid priority' })
    @Transform(({ value }) => value?.toUpperCase())
    priority?: Priority;

    @IsOptional()
    @Type(() => Date)
    @IsDate({ message: 'Invalid date format' })
    dueDate?: Date;
}