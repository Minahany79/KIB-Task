import { Injectable, Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cache } from 'cache-manager';
import { Movie } from './entities/movie.entity';
import { Genre } from '../genres/entities/genre.entity';
import { TmdbService } from './tmdb.service';
import { PaginationService } from '../../shared/services/pagination.service';
import { CACHE_MANAGER } from '@nestjs/cache-manager';

@Injectable()
export class MoviesService {
  constructor(
    @InjectRepository(Movie)
    private readonly movieRepository: Repository<Movie>,
    @InjectRepository(Genre)
    private readonly genreRepository: Repository<Genre>,
    @Inject(CACHE_MANAGER)
    private readonly cacheManager: Cache,
    private readonly tmdbService: TmdbService,
    private readonly paginationService: PaginationService,
  ) {}

  private async getCachedOrFetch<T>(
    key: string,
    fetchFn: () => Promise<T>,
    ttl = 3600,
  ): Promise<T> {
    const cached = await this.cacheManager.get<T>(key);
    if (cached) {
      return cached;
    }

    const data = await fetchFn();
    await this.cacheManager.set(key, data, ttl);
    return data;
  }

  async syncMovie(tmdbId: number): Promise<Movie> {
    const cacheKey = `movie:${tmdbId}`;
    return this.getCachedOrFetch(cacheKey, async () => {
      const tmdbMovie = await this.tmdbService.getMovie(tmdbId);

      let movie = await this.movieRepository.findOne({ where: { tmdbId } });
      if (!movie) {
        movie = this.movieRepository.create();
      }

      const genres = await Promise.all(
        tmdbMovie.genres.map(async (genreData) => {
          let genre = await this.genreRepository.findOne({
            where: { tmdbId: genreData.id },
          });

          if (!genre) {
            genre = this.genreRepository.create({
              tmdbId: genreData.id,
              name: genreData.name,
            });
            await this.genreRepository.save(genre);
          }

          return genre;
        }),
      );

      movie.tmdbId = tmdbMovie.id;
      movie.title = tmdbMovie.title;
      movie.overview = tmdbMovie.overview;
      movie.posterPath = tmdbMovie.poster_path;
      movie.releaseDate = new Date(tmdbMovie.release_date);
      movie.voteAverage = tmdbMovie.vote_average;
      movie.voteCount = tmdbMovie.vote_count;
      movie.genres = genres;

      return this.movieRepository.save(movie);
    });
  }

  async findAll(page = 1, limit = 10, genreIds?: number[]) {
    const queryBuilder = this.movieRepository
      .createQueryBuilder('movie')
      .leftJoinAndSelect('movie.genres', 'genre')
      .leftJoinAndSelect('movie.ratings', 'rating');

    if (genreIds && genreIds.length > 0) {
      queryBuilder.andWhere('genre.id IN (:...genreIds)', { genreIds });
    }

    const paginatedResult = await this.paginationService.paginate(
      queryBuilder,
      {
        page,
        limit,
      },
    );

    // Calculate average ratings
    const moviesWithRatings = paginatedResult.items.map((movie: any) => {
      const ratings = movie.ratings || [];
      const averageRating =
        ratings.length > 0
          ? ratings.reduce((sum, r) => sum + Number(r.value), 0) /
            ratings.length
          : null;
      return { ...movie, averageRating };
    });

    return {
      items: moviesWithRatings,
      meta: paginatedResult.meta,
    };
  }

  async syncPopularMovies(): Promise<void> {
    const popularMovies = await this.tmdbService.getPopularMovies();
    await Promise.all(
      popularMovies.results.map((movie) => this.syncMovie(movie.id)),
    );
  }

  async syncGenres(): Promise<void> {
    const genres = await this.tmdbService.getGenres();
    await Promise.all(
      genres.map(async (genreData) => {
        let genre = await this.genreRepository.findOne({
          where: { tmdbId: genreData.id },
        });

        if (!genre) {
          genre = this.genreRepository.create({
            tmdbId: genreData.id,
            name: genreData.name,
          });
          await this.genreRepository.save(genre);
        }
      }),
    );
  }

  async search(query: string, page = 1, limit = 10) {
    const cacheKey = `search:${query}:${page}`;
    return this.getCachedOrFetch(cacheKey, async () => {
      const searchResults = await this.tmdbService.searchMovies(query, page);
      const movies = await Promise.all(
        searchResults.results.map((movie) => this.syncMovie(movie.id)),
      );

      return {
        items: movies,
        meta: {
          totalItems: searchResults.total_results,
          itemCount: movies.length,
          itemsPerPage: limit,
          totalPages: Math.ceil(searchResults.total_results / limit),
          currentPage: page,
        },
      };
    });
  }
}
