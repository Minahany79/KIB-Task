import {
  Controller,
  Get,
  Body,
  Patch,
  Param,
  UseGuards,
  Query,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { AuthGuard } from 'src/shared/guards/auth.guard';
import { RolesGuard } from 'src/shared/guards/roles.guard';
import { Roles } from 'src/shared/decorators/roles.decorator';
import { RolesType } from 'src/shared/enums/roles.enum';
import { PaginationService } from 'src/shared/services/pagination.service';
import { ChangePasswordDto } from './dto/change-password.dto';
import { GetUser } from 'src/shared/decorators/get-user.decorator';

@UseGuards(AuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly paginationService: PaginationService,
  ) {}

  @Get()
  @Roles(RolesType.ADMIN)
  findAll(@Query('page') page?: string, @Query('limit') limit?: string) {
    const options = this.paginationService.createPaginationOptions(page, limit);
    return this.usersService.findAll(options);
  }

  @Get(':id')
  @Roles(RolesType.ADMIN)
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Patch(':id/toggle-block')
  @Roles(RolesType.ADMIN)
  async toggleBlock(@Param('id') id: string) {
    return this.usersService.toggleBlock(id);
  }

  @Patch('/change-password')
  @Roles(RolesType.USER)
  async changePassword(
    @GetUser('id') userId: string,
    @Body() changePasswordDto: ChangePasswordDto,
  ) {
    await this.usersService.changePassword(userId, changePasswordDto);
    return { message: 'Password changed successfully' };
  }
}
