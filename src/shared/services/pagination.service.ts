import { Injectable } from '@nestjs/common';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { PaginationOptions, PaginatedResult } from '../interfaces/pagination';

@Injectable()
export class PaginationService {
  async paginate<T>(
    queryBuilder: SelectQueryBuilder<T> | Repository<T>,
    options: PaginationOptions = {},
  ): Promise<PaginatedResult<T>> {
    const page = Number(options.page) || 1;
    const limit = Number(options.limit) || 10;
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
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 10,
    };
  }
}
