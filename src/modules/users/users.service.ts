import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';
import { PaginationOptions } from 'src/shared/interfaces/pagination';
import { PaginationService } from 'src/shared/services/pagination.service';
import { CreateUserDto } from '../auth/dto/create-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly paginationService: PaginationService,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const newUser = this.userRepository.create({
      ...createUserDto,
      role: { id: createUserDto.roleId },
    });
    return await this.userRepository.save(newUser);
  }

  async upsert(createUserDto: CreateUserDto) {
    return this.userRepository.upsert(
      {
        ...createUserDto,
        role: { id: createUserDto.roleId },
      },
      ['email'],
    );
  }

  async findAll(options?: PaginationOptions) {
    const queryBuilder = this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role')
      .select([
        'user.id',
        'user.email',
        'user.firstName',
        'user.lastName',
        'user.isBlocked',
        'role',
      ]);

    return this.paginationService.paginate(queryBuilder, options);
  }

  async findOne(id: string): Promise<User | null> {
    return await this.userRepository.findOne({
      where: { id },
      relations: ['role'],
    });
  }

  async findOneByVerifiedEmail(email: string): Promise<User | null> {
    return await this.userRepository.findOneBy({
      email,
      isAccountVerified: true,
    });
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    return await this.userRepository.update(id, updateUserDto);
  }

  async toggleBlock(id: string): Promise<User> {
    const user = await this.findOne(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    user.isBlocked = !user.isBlocked;
    return await this.userRepository.save(user);
  }
}
