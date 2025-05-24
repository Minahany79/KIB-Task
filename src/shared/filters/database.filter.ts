import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { Response } from 'express';
import { PostgresErrorCode } from '../enums/database.enum';

@Catch(QueryFailedError)
export class DatabaseExceptionFilter implements ExceptionFilter {
  catch(exception: QueryFailedError, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';

    // Handle Postgres error codes
    switch (exception['code']) {
      case PostgresErrorCode.UniqueViolation:
        status = HttpStatus.CONFLICT;
        const detail = exception['detail'];
        // Extract the field name from the error detail
        const match = detail?.match(/Key \((.*?)\)=/);
        const field = match ? match[1] : 'field';
        message = `A record with this ${field} already exists`;
        break;
      case PostgresErrorCode.ForeignKeyViolation:
        status = HttpStatus.BAD_REQUEST;
        message = 'Related record not found';
        break;
      case PostgresErrorCode.InvalidTextRepresentation:
        status = HttpStatus.BAD_REQUEST;
        message = 'Invalid data type';
        break;
    }

    response.status(status).json({
      message,
      statusCode: status,
      error: exception.name,
      timestamp: new Date().toISOString(),
    });
  }
}
