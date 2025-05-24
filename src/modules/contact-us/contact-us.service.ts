import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ContactUs } from './entities/contact-us.entity';
import { CreateContactUsDto } from './dto/create-contact-us.dto';
import { PaginationService } from 'src/shared/services/pagination.service';
import { PaginationOptions } from 'src/shared/interfaces/pagination';

@Injectable()
export class ContactUsService {
  constructor(
    @InjectRepository(ContactUs)
    private contactUsRepository: Repository<ContactUs>,
    private readonly paginationService: PaginationService,
  ) {}

  async create(createContactUsDto: CreateContactUsDto): Promise<ContactUs> {
    const contactUs = this.contactUsRepository.create(createContactUsDto);
    return await this.contactUsRepository.save(contactUs);
  }

  async findAll(options?: PaginationOptions) {
    const queryBuilder = this.contactUsRepository
      .createQueryBuilder('contactUs')
      .orderBy('contactUs.createdAt', 'DESC');

    return this.paginationService.paginate(queryBuilder, options);
  }

  async findOne(id: number): Promise<ContactUs> {
    const ContactUs = await this.contactUsRepository.findOne({ where: { id } });
    if (!ContactUs) {
      throw new NotFoundException('ContactUs message not found');
    }
    return ContactUs;
  }

  async markAsRead(id: number) {
    return await this.contactUsRepository.update(id, { isRead: true });
  }

  async delete(id: number): Promise<void> {
    await this.contactUsRepository.delete(id);
  }
}
