import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Watchlist } from './entities/watchlist.entity';
import { Movie } from '../movies/entities/movie.entity';
import { User } from '../users/entities/user.entity';

@Injectable()
export class WatchlistService {
  constructor(
    @InjectRepository(Watchlist)
    private readonly watchlistRepository: Repository<Watchlist>,
    @InjectRepository(Movie)
    private readonly movieRepository: Repository<Movie>,
  ) {}

  async addToWatchlist(user: User, movieId: number): Promise<Watchlist> {
    const movie = await this.movieRepository.findOne({
      where: { tmdbId: movieId },
    });
    if (!movie) {
      throw new NotFoundException('Movie not found');
    }

    const existingEntry = await this.watchlistRepository.findOne({
      where: { user: { id: user.id }, movie: { id: movie.id } },
    });

    if (existingEntry) {
      return existingEntry;
    }

    const watchlistEntry = this.watchlistRepository.create({
      movie,
      user,
    });

    return this.watchlistRepository.save(watchlistEntry);
  }

  async removeFromWatchlist(user: User, movieId: number): Promise<void> {
    const movie = await this.movieRepository.findOne({
      where: { tmdbId: movieId },
    });
    if (!movie) {
      throw new NotFoundException('Movie not found');
    }

    await this.watchlistRepository.delete({
      user: { id: user.id },
      movie: { id: movie.id },
    });
  }

  async getUserWatchlist(userId: string): Promise<Watchlist[]> {
    return this.watchlistRepository.find({
      where: { user: { id: userId } },
      relations: ['movie', 'movie.genres'],
    });
  }

  async isInWatchlist(userId: string, movieId: number): Promise<boolean> {
    const count = await this.watchlistRepository.count({
      where: {
        user: { id: userId },
        movie: { tmdbId: movieId },
      },
    });
    return count > 0;
  }
}
