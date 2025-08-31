import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToMany,
  JoinTable,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Genre } from '../../genres/entities/genre.entity';
import { Rating } from '../../ratings/entities/rating.entity';
import { Watchlist } from '../../watchlist/entities/watchlist.entity';

@Entity('movies')
export class Movie {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  tmdbId: number;

  @Column()
  title: string;

  @Column('text')
  overview: string;

  @Column()
  posterPath: string;

  @Column()
  releaseDate: Date;

  @Column('decimal', { precision: 3, scale: 1 })
  voteAverage: number;

  @Column()
  voteCount: number;

  @ManyToMany(() => Genre)
  @JoinTable()
  genres: Genre[];

  @OneToMany(() => Rating, (rating) => rating.movie)
  ratings: Rating[];

  @OneToMany(() => Watchlist, (watchlist) => watchlist.movie)
  watchlists: Watchlist[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Calculated average rating based on user ratings
  averageRating?: number;
}
