import {
  Controller,
  Get,
  Post,
  Query,
  Param,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { MoviesService } from './movies.service';
import { AuthGuard } from '../../shared/guards/auth.guard';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';

@ApiTags('movies')
@Controller('movies')
export class MoviesController {
  constructor(private readonly moviesService: MoviesService) {}

  @Get()
  @ApiOperation({ summary: 'Get all movies with pagination and filtering' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'genreIds', required: false, type: [Number] })
  async findAll(
    @Query('page', new ParseIntPipe()) page = 1,
    @Query('limit', new ParseIntPipe()) limit = 10,
    @Query('genreIds') genreIds?: number[],
  ) {
    return this.moviesService.findAll(page, limit, genreIds);
  }

  @Get('search')
  @ApiOperation({ summary: 'Search movies by query' })
  @ApiQuery({ name: 'query', required: true, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  async search(
    @Query('query') query: string,
    @Query('page', new ParseIntPipe()) page = 1,
  ) {
    return this.moviesService.search(query, page);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a movie by ID' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.moviesService.syncMovie(id);
  }

  @Post('sync/popular')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Sync popular movies from TMDB' })
  async syncPopular() {
    await this.moviesService.syncPopularMovies();
    return { message: 'Popular movies synced successfully' };
  }

  @Post('sync/genres')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Sync movie genres from TMDB' })
  async syncGenres() {
    await this.moviesService.syncGenres();
    return { message: 'Genres synced successfully' };
  }
}
