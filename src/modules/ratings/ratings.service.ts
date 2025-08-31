import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Rating } from './entities/rating.entity';
import { Movie } from '../movies/entities/movie.entity';
import { User } from '../users/entities/user.entity';

@Injectable()
export class RatingsService {
  constructor(
    @InjectRepository(Rating)
    private readonly ratingRepository: Repository<Rating>,
    @InjectRepository(Movie)
    private readonly movieRepository: Repository<Movie>,
  ) {}

  async rateMovie(user: User, movieId: number, value: number): Promise<Rating> {
    const movie = await this.movieRepository.findOne({
      where: { tmdbId: movieId },
    });
    if (!movie) {
      throw new NotFoundException('Movie not found');
    }

    let rating = await this.ratingRepository.findOne({
      where: { user: { id: user.id }, movie: { id: movie.id } },
    });

    if (!rating) {
      rating = this.ratingRepository.create({
        movie,
        user,
        value,
      });
    } else {
      rating.value = value;
    }

    return this.ratingRepository.save(rating);
  }

  async getUserRating(userId: string, movieId: number): Promise<Rating | null> {
    return this.ratingRepository.findOne({
      where: {
        user: { id: userId },
        movie: { tmdbId: movieId },
      },
    });
  }

  async getMovieAverageRating(movieId: number): Promise<number> {
    const result = await this.ratingRepository
      .createQueryBuilder('rating')
      .select('AVG(rating.value)', 'average')
      .where('rating.movie.tmdbId = :movieId', { movieId })
      .getRawOne();

    return result?.average || 0;
  }
}
