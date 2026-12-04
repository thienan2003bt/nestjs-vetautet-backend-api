import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Res,
  UploadedFile,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import {
  cpSync,
  createReadStream,
  createWriteStream,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  statSync,
} from 'fs';
import path from 'path';
import { MyLogger } from '../logger/my.logger.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { LoginUserDto } from './dto/login-user.dto.js';
import { RegisterUserDto } from './dto/register-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { storage } from './oss.js';
import { UserService } from './user.service.js';

@Controller('user')
export class UserController {
  private readonly logger = new MyLogger();
  constructor(private readonly userService: UserService) {}

  @Post('register')
  register(@Body() registerUserDto: RegisterUserDto) {
    return this.userService.register(registerUserDto);
  }

  @Post('login')
  login(@Body() loginUserDto: LoginUserDto) {
    return this.userService.login(loginUserDto);
  }

  @Get('merge/file')
  mergeFile(@Query('filename') filename: string, @Res() res: Response) {
    const nameDirectory = path.join('./uploads/', filename);
    const files = readdirSync(nameDirectory);
    let startPosition = 0;
    files.map((file) => {
      const filePath = path.join(nameDirectory, file);

      const streamFile = createReadStream(filePath);
      streamFile.pipe(
        createWriteStream(path.join('./uploads/large-file', filename), {
          start: startPosition,
        }).on('finish', () => {
          rmSync(filePath, { force: true });
        }),
      );
      startPosition += statSync(filePath).size;
    });

    return res.json({
      link: 'http://localhost:3000/uploads/large-file/' + filename,
      filename: filename,
    });
  }

  @Post('upload/large-file')
  @Post('upload/avatar')
  @UseInterceptors(
    FileInterceptor('file', {
      dest: './uploads/large-file',
    }),
  )
  uploadLargeFile(
    @UploadedFiles() files: Express.Multer.File[],
    @Body() body: { name: string },
  ) {
    const fileName = body.name.match(/[^.]+$/)?.[1] ?? body.name;
    const nameDirectory = path.join('./uploads/chunks-', fileName);

    if (!existsSync(nameDirectory)) {
      mkdirSync(nameDirectory, { recursive: true });
    }
    cpSync(files[0].path, path.join(nameDirectory, body.name));

    rmSync(files[0].path, { force: true });

    return files.map((file) => file.path);
  }

  @Post('upload/avatar')
  @UseInterceptors(
    FileInterceptor('file', {
      dest: './uploads/avatar',
      storage: storage,
      limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
      fileFilter: (_request, file, callback) => {
        const extension = path.extname(file.originalname).toLowerCase();
        if (['.jpg', '.jpeg', '.png'].includes(extension)) {
          callback(null, true);
        } else {
          callback(
            new BadRequestException(
              'Only .jpg, .jpeg, and .png files are allowed',
            ),
            false,
          );
        }
      },
    }),
  )
  uploadFile(@UploadedFile() file: Express.Multer.File) {
    return file.path;
  }

  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }

  @Get()
  findAll() {
    return this.userService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.userService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.userService.update(+id, updateUserDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.userService.remove(+id);
  }
}
