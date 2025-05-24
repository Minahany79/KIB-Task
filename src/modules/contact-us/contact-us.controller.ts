import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  UseGuards,
  Patch,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { RolesGuard } from '../../shared/guards/roles.guard';
import { Roles } from '../../shared/decorators/roles.decorator';
import { RolesType } from '../../shared/enums/roles.enum';
import { CreateContactUsDto } from './dto/create-contact-us.dto';
import { ContactUsService } from './contact-us.service';
import { AuthGuard } from 'src/shared/guards/auth.guard';
import { PaginationService } from 'src/shared/services/pagination.service';

@Controller('contact-us')
export class ContactUsController {
  constructor(
    private readonly contactUsService: ContactUsService,
    private readonly paginationService: PaginationService,
  ) {}

  @Post()
  create(@Body() createContactUsDto: CreateContactUsDto) {
    return this.contactUsService.create(createContactUsDto);
  }

  @Get()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RolesType.ADMIN)
  findAll(@Query('page') page?: string, @Query('limit') limit?: string) {
    const options = this.paginationService.createPaginationOptions(page, limit);
    return this.contactUsService.findAll(options);
  }

  @Get(':id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RolesType.ADMIN)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.contactUsService.findOne(id);
  }

  @Patch(':id/read')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RolesType.ADMIN)
  markAsRead(@Param('id', ParseIntPipe) id: number) {
    return this.contactUsService.markAsRead(id);
  }

  @Delete(':id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RolesType.ADMIN)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.contactUsService.delete(id);
  }
}
