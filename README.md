# TMDB API Integration with NestJS

A NestJS application that integrates with The Movie Database (TMDB) API to provide movie information, ratings, and watchlist functionality.

## Features

- Integration with TMDB API
- Movie search and filtering
- User ratings
- Personal watchlist
- Caching with Redis
- Authentication and authorization
- API documentation with Swagger
- Docker containerization
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

## Prerequisites

- Node.js (v18 or later)
- Docker and Docker Compose
- TMDB API Key (get it from https://www.themoviedb.org/settings/api)

## Getting Started

1. Clone the repository:

```bash
git clone <repository-url>
cd <repository-name>
```

2. Create a `.env` file in the project root with the following content:

```env
# Database
DATABASE_HOST=postgres
DATABASE_PORT=5432
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=postgres
DATABASE_NAME=tmdb_app

# Redis
REDIS_HOST=redis
REDIS_PORT=6379

# JWT
JWT_SECRET=your-jwt-secret-key
JWT_EXPIRATION=1d

# TMDB
TMDB_API_KEY=your-tmdb-api-key

# App
PORT=8080
NODE_ENV=development
```

3. Start the application using Docker Compose:

```bash
docker-compose up --build
```

The application will be available at http://localhost:8080

## API Documentation

Once the application is running, you can access the Swagger API documentation at:
http://localhost:8080/api/docs

## Project Structure

- `src/modules/movies` - Movie-related functionality and TMDB integration
- `src/modules/ratings` - User movie ratings
- `src/modules/watchlist` - User watchlist management
- `src/modules/auth` - Authentication and authorization
- `src/modules/users` - User management
- `src/shared` - Shared utilities, services, and decorators

## API Endpoints

### Movies

- `GET /api/movies` - List all movies with pagination and filtering
- `GET /api/movies/search` - Search movies by title
- `GET /api/movies/:id` - Get movie details
- `POST /api/movies/sync/popular` - Sync popular movies (admin only)
- `POST /api/movies/sync/genres` - Sync movie genres (admin only)

### Ratings

- `POST /api/ratings/:movieId` - Rate a movie
- `GET /api/ratings/:movieId` - Get user's rating for a movie
- `GET /api/ratings/:movieId/average` - Get movie's average rating

### Watchlist

- `POST /api/watchlist/:movieId` - Add movie to watchlist
- `DELETE /api/watchlist/:movieId` - Remove movie from watchlist
- `GET /api/watchlist` - Get user's watchlist
- `GET /api/watchlist/:movieId/status` - Check if movie is in watchlist

## Testing

Run tests:

```bash
# unit tests
npm run test

# e2e tests
npm run test:e2e
```

## Database Migrations

Generate a migration:

```bash
npm run migration:generate migrations/MigrationName
```

Run migrations:

```bash
npm run migration:run
```

Revert migrations:

```bash
npm run migration:revert
```

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://kamilmysliwiec.com)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](LICENSE).
