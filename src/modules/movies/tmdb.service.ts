import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class TmdbService {
  private readonly apiKey: string;
  private readonly baseUrl: string;

  constructor() {
    this.apiKey = process.env.TMDB_API_KEY;
    this.baseUrl = 'https://api.themoviedb.org/3';

    if (!this.apiKey) {
      throw new Error('TMDB_API_KEY environment variable is not set');
    }
  }

  private getHeaders() {
    return {
      Authorization: `Bearer ${this.apiKey}`,
      'Content-Type': 'application/json',
    };
  }

  async getMovie(movieId: number) {
    try {
      const response = await axios.get(`${this.baseUrl}/movie/${movieId}`, {
        headers: this.getHeaders(),
      });
      return response.data;
    } catch (error) {
      throw new HttpException(
        'Failed to fetch movie from TMDB',
        HttpStatus.BAD_GATEWAY,
      );
    }
  }

  async searchMovies(query: string, page = 1) {
    try {
      const response = await axios.get(`${this.baseUrl}/search/movie`, {
        params: { query, page },
        headers: this.getHeaders(),
      });
      return response.data;
    } catch (error) {
      throw new HttpException(
        'Failed to search movies from TMDB',
        HttpStatus.BAD_GATEWAY,
      );
    }
  }

  async getPopularMovies(page = 1) {
    try {
      const response = await axios.get(`${this.baseUrl}/movie/popular`, {
        params: { page },
        headers: this.getHeaders(),
      });
      return response.data;
    } catch (error) {
      throw new HttpException(
        'Failed to fetch popular movies from TMDB',
        HttpStatus.BAD_GATEWAY,
      );
    }
  }

  async getGenres() {
    try {
      const response = await axios.get(`${this.baseUrl}/genre/movie/list`, {
        headers: this.getHeaders(),
      });
      return response.data.genres;
    } catch (error) {
      throw new HttpException(
        'Failed to fetch genres from TMDB',
        HttpStatus.BAD_GATEWAY,
      );
    }
  }
}
