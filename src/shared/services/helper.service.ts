import { Injectable } from '@nestjs/common';

@Injectable()
export class HelperService {
  generateRandomNumber(length: number): string {
    const min = Math.pow(10, length - 1);
    const max = Math.pow(10, length) - 1;
    return Math.floor(Math.random() * (max - min + 1) + min).toString();
  }

  stringify(data: any): string {
    return JSON.stringify(data);
  }

  parse(data: string): any {
    try {
      return JSON.parse(data);
    } catch {
      return data;
    }
  }

  expiredIn(time: number, unit: 'second' | 'minute' | 'hour' | 'day'): number {
    switch (unit) {
      case 'second':
        return time;
      case 'minute':
        return time * 60;
      case 'hour':
        return time * 60 * 60;
      case 'day':
        return time * 24 * 60 * 60;
      default:
        return time;
    }
  }
}
