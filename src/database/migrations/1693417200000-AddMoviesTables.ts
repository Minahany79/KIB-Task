import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddMoviesTables1693417200000 implements MigrationInterface {
  name = 'AddMoviesTables1693417200000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "genres" (
        "id" SERIAL NOT NULL,
        "tmdbId" integer NOT NULL,
        "name" character varying NOT NULL,
        CONSTRAINT "UQ_genres_tmdbId" UNIQUE ("tmdbId"),
        CONSTRAINT "PK_genres" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "movies" (
        "id" SERIAL NOT NULL,
        "tmdbId" integer NOT NULL,
        "title" character varying NOT NULL,
        "overview" text NOT NULL,
        "posterPath" character varying NOT NULL,
        "releaseDate" TIMESTAMP NOT NULL,
        "voteAverage" decimal(3,1) NOT NULL,
        "voteCount" integer NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_movies_tmdbId" UNIQUE ("tmdbId"),
        CONSTRAINT "PK_movies" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "movies_genres" (
        "moviesId" integer NOT NULL,
        "genresId" integer NOT NULL,
        CONSTRAINT "PK_movies_genres" PRIMARY KEY ("moviesId", "genresId")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "ratings" (
        "id" SERIAL NOT NULL,
        "value" decimal(2,1) NOT NULL,
        "movieId" integer,
        "userId" integer,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_ratings" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "watchlists" (
        "id" SERIAL NOT NULL,
        "movieId" integer,
        "userId" integer,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_watchlists" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      ALTER TABLE "movies_genres"
      ADD CONSTRAINT "FK_movies_genres_movies"
      FOREIGN KEY ("moviesId")
      REFERENCES "movies"("id")
      ON DELETE CASCADE
      ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      ALTER TABLE "movies_genres"
      ADD CONSTRAINT "FK_movies_genres_genres"
      FOREIGN KEY ("genresId")
      REFERENCES "genres"("id")
      ON DELETE CASCADE
      ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      ALTER TABLE "ratings"
      ADD CONSTRAINT "FK_ratings_movies"
      FOREIGN KEY ("movieId")
      REFERENCES "movies"("id")
      ON DELETE CASCADE
      ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      ALTER TABLE "ratings"
      ADD CONSTRAINT "FK_ratings_users"
      FOREIGN KEY ("userId")
      REFERENCES "users"("id")
      ON DELETE CASCADE
      ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      ALTER TABLE "watchlists"
      ADD CONSTRAINT "FK_watchlists_movies"
      FOREIGN KEY ("movieId")
      REFERENCES "movies"("id")
      ON DELETE CASCADE
      ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      ALTER TABLE "watchlists"
      ADD CONSTRAINT "FK_watchlists_users"
      FOREIGN KEY ("userId")
      REFERENCES "users"("id")
      ON DELETE CASCADE
      ON UPDATE NO ACTION
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE "watchlists" DROP CONSTRAINT "FK_watchlists_users"',
    );
    await queryRunner.query(
      'ALTER TABLE "watchlists" DROP CONSTRAINT "FK_watchlists_movies"',
    );
    await queryRunner.query(
      'ALTER TABLE "ratings" DROP CONSTRAINT "FK_ratings_users"',
    );
    await queryRunner.query(
      'ALTER TABLE "ratings" DROP CONSTRAINT "FK_ratings_movies"',
    );
    await queryRunner.query(
      'ALTER TABLE "movies_genres" DROP CONSTRAINT "FK_movies_genres_genres"',
    );
    await queryRunner.query(
      'ALTER TABLE "movies_genres" DROP CONSTRAINT "FK_movies_genres_movies"',
    );
    await queryRunner.query('DROP TABLE "watchlists"');
    await queryRunner.query('DROP TABLE "ratings"');
    await queryRunner.query('DROP TABLE "movies_genres"');
    await queryRunner.query('DROP TABLE "movies"');
    await queryRunner.query('DROP TABLE "genres"');
  }
}
