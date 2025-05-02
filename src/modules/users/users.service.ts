import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { PaginationOptions } from 'src/shared/interfaces/pagination';
import { PaginationService } from 'src/shared/services/pagination.service';
import * as bcrypt from 'bcrypt';
import { ChangePasswordDto } from './dto/change-password.dto';
import { FileService } from 'src/shared/services/file.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly paginationService: PaginationService,
    private readonly fileService: FileService,
    private readonly configService: ConfigService,
  ) {}

  async create(createUserDto: DeepPartial<User>): Promise<User> {
    const newUser = this.userRepository.create({
      ...createUserDto,
      role: { id: createUserDto.role.id },
    });
    return await this.userRepository.save(newUser);
  }

  async upsert(createUserDto: DeepPartial<User>) {
    return this.userRepository.upsert(
      {
        ...createUserDto,
        role: { id: createUserDto.role.id },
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
    return await this.userRepository.findOne({
      where: {
        email,
        isAccountVerified: true,
      },
      relations: {
        role: true,
      },
    });
  }

  async toggleBlock(id: string): Promise<User> {
    const user = await this.findOne(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    user.isBlocked = !user.isBlocked;
    return await this.userRepository.save(user);
  }

  async changePassword(
    userId: string,
    changePasswordDto: ChangePasswordDto,
  ): Promise<void> {
    const user = await this.findOne(userId);

    const isPasswordValid = await bcrypt.compare(
      changePasswordDto.currentPassword,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    const hashedPassword = await bcrypt.hash(changePasswordDto.newPassword, 10);
    await this.userRepository.update(userId, { password: hashedPassword });
  }

  async updateProfilePicture(userId: string, file: Express.Multer.File) {
    const user = await this.findOne(userId);

    // Delete old profile picture if exists
    if (user.profilePicPath) {
      await this.fileService.deleteFile(user.profilePicPath);
    }

    // Save new profile picture
    const profilePicPath = await this.fileService.saveFile(
      file,
      this.configService.get<string>('PROFILE_PICTURES_PATH'),
      userId,
    );

    // Update user profile picture path in database
    user.profilePicPath = profilePicPath;
    await this.userRepository.save(user);
    return { profilePicPath };
  }

  async updatePassword(userId: string, hashedPassword: string): Promise<void> {
    await this.userRepository.update(userId, { password: hashedPassword });
  }

  async updateProfile(userId: string, updateProfileDto: DeepPartial<User>) {
    return await this.userRepository.update(userId, {
      ...updateProfileDto,
    });
  }
}
