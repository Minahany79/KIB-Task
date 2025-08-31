import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { RatingsService } from './ratings.service';
import { AuthGuard } from '../../shared/guards/auth.guard';
import { GetUser } from '../../shared/decorators/get-user.decorator';
import { User } from '../users/entities/user.entity';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('ratings')
@Controller('ratings')
@UseGuards(AuthGuard)
export class RatingsController {
  constructor(private readonly ratingsService: RatingsService) {}

  @Post(':movieId')
  @ApiOperation({ summary: 'Rate a movie' })
  @ApiResponse({ status: 201, description: 'Rating saved successfully.' })
  async rateMovie(
    @GetUser() user: User,
    @Param('movieId', ParseIntPipe) movieId: number,
    @Body('value', ParseIntPipe) value: number,
  ) {
    return this.ratingsService.rateMovie(user, movieId, value);
  }

  @Get(':movieId')
  @ApiOperation({ summary: 'Get user rating for a movie' })
  async getUserRating(
    @GetUser() user: User,
    @Param('movieId', ParseIntPipe) movieId: number,
  ) {
    return this.ratingsService.getUserRating(user.id, movieId);
  }

  @Get(':movieId/average')
  @ApiOperation({ summary: 'Get average rating for a movie' })
  async getMovieAverageRating(@Param('movieId', ParseIntPipe) movieId: number) {
    return {
      averageRating: await this.ratingsService.getMovieAverageRating(movieId),
    };
  }
}
