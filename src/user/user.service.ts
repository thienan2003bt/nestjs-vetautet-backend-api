import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { DbService } from '../db/db.service.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { RegisterUserDto } from './dto/register-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { User } from './entities/user.entity.js';

@Injectable()
export class UserService {
  @Inject(DbService)
  private readonly dbService: DbService;

  async register(registerUserDto: RegisterUserDto) {
    const user = new User();
    user.accountName = registerUserDto.accountName;
    user.password = registerUserDto.password;

    const existingUsers = await this.dbService.read();
    const isAccountNameTaken = existingUsers.some(
      (u: User) => u.accountName === user.accountName,
    );

    if (isAccountNameTaken) {
      throw new BadRequestException('Account name is already taken');
    }
    if (Array.isArray(existingUsers)) {
      existingUsers.push(user);
    } else {
      await this.dbService.write([user]);
      return user;
    }
    await this.dbService.write(existingUsers);
    return user;
  }

  async login(loginUserDto: RegisterUserDto) {
    const existingUsers = await this.dbService.read();
    const foundUser = existingUsers.find(
      (u: User) => u.accountName === loginUserDto.accountName,
    );
    if (!foundUser) {
      throw new BadRequestException('Invalid credentials');
    }
    if (foundUser.password !== loginUserDto.password) {
      throw new BadRequestException('Invalid credentials');
    }
    return foundUser;
  }

  create(createUserDto: CreateUserDto) {
    return 'This action adds a new user';
  }

  findAll() {
    return `This action returns all user`;
  }

  findOne(id: number) {
    return `This action returns a #${id} user`;
  }

  update(id: number, updateUserDto: UpdateUserDto) {
    return `This action updates a #${id} user`;
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }
}
