import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { PaginationOptions, PaginatedResult } from '../interfaces/pagination';

@Injectable()
export class PaginationService {
  private readonly defaultPage: number;
  private readonly defaultLimit: number;

  constructor(private readonly configService: ConfigService) {
    this.defaultPage = this.configService.get<number>(
      'PAGINATION_DEFAULT_PAGE',
    );
    this.defaultLimit = this.configService.get<number>(
      'PAGINATION_DEFAULT_LIMIT',
    );
  }

  async paginate<T>(
    queryBuilder: SelectQueryBuilder<T> | Repository<T>,
    options: PaginationOptions = {},
  ): Promise<PaginatedResult<T>> {
    const page = options.page;
    const limit = options.limit;
    const skip = (page - 1) * limit;

    let query: SelectQueryBuilder<T>;
    if (queryBuilder instanceof Repository) {
      query = queryBuilder.createQueryBuilder();
    } else {
      query = queryBuilder;
    }

    const [items, total] = await query.take(limit).skip(skip).getManyAndCount();

    return {
      items,
      meta: {
        totalItems: total,
        itemCount: items.length,
        itemsPerPage: limit,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
      },
    };
  }

  createPaginationOptions(
    page?: number | string,
    limit?: number | string,
  ): PaginationOptions {
    return {
      page: page ? Number(page) : Number(this.defaultPage),
      limit: limit ? Number(limit) : Number(this.defaultLimit),
    };
  }
}
