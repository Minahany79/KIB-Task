import {
  Controller,
  Post,
  Delete,
  Get,
  Param,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { WatchlistService } from './watchlist.service';
import { AuthGuard } from '../../shared/guards/auth.guard';
import { GetUser } from '../../shared/decorators/get-user.decorator';
import { User } from '../users/entities/user.entity';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('watchlist')
@Controller('watchlist')
@UseGuards(AuthGuard)
export class WatchlistController {
  constructor(private readonly watchlistService: WatchlistService) {}

  @Post(':movieId')
  @ApiOperation({ summary: 'Add a movie to watchlist' })
  @ApiResponse({
    status: 201,
    description: 'Movie added to watchlist successfully.',
  })
  async addToWatchlist(
    @GetUser() user: User,
    @Param('movieId', ParseIntPipe) movieId: number,
  ) {
    return this.watchlistService.addToWatchlist(user, movieId);
  }

  @Delete(':movieId')
  @ApiOperation({ summary: 'Remove a movie from watchlist' })
  async removeFromWatchlist(
    @GetUser() user: User,
    @Param('movieId', ParseIntPipe) movieId: number,
  ) {
    await this.watchlistService.removeFromWatchlist(user, movieId);
    return { message: 'Movie removed from watchlist' };
  }

  @Get()
  @ApiOperation({ summary: "Get user's watchlist" })
  async getUserWatchlist(@GetUser() user: User) {
    return this.watchlistService.getUserWatchlist(user.id);
  }

  @Get(':movieId/status')
  @ApiOperation({ summary: "Check if a movie is in user's watchlist" })
  async isInWatchlist(
    @GetUser() user: User,
    @Param('movieId', ParseIntPipe) movieId: number,
  ) {
    return {
      isInWatchlist: await this.watchlistService.isInWatchlist(
        user.id,
        movieId,
      ),
    };
  }
}
