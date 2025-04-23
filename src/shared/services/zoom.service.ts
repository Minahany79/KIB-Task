import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import axios from 'axios';
import {
  CreateMeetingDto,
  UpdateMeetingDto,
  ZoomMeetingResponse,
  ZoomErrorResponse,
} from '../interfaces/zoom';

@Injectable()
export class ZoomService {
  private readonly logger = new Logger(ZoomService.name);
  private readonly baseUrl: string;
  private token: string;
  private tokenExpiration: number;

  constructor(
    private readonly configService: ConfigService,
    private readonly jwtService: JwtService,
  ) {
    this.baseUrl = configService.get<string>('ZOOM_API_BASE_URL');
    this.generateToken();
  }

  async createMeeting(data: CreateMeetingDto): Promise<ZoomMeetingResponse> {
    try {
      const response = await axios.post<ZoomMeetingResponse>(
        `${this.baseUrl}/users/me/meetings`,
        data,
        { headers: this.headers },
      );
      return response.data;
    } catch (error) {
      this.logger.error(
        'Error creating Zoom meeting:',
        (error.response?.data as ZoomErrorResponse) || error.message,
      );
      throw error;
    }
  }

  async updateMeeting(
    meetingId: number,
    data: UpdateMeetingDto,
  ): Promise<ZoomMeetingResponse> {
    try {
      const response = await axios.patch<ZoomMeetingResponse>(
        `${this.baseUrl}/meetings/${meetingId}`,
        data,
        { headers: this.headers },
      );
      return response.data;
    } catch (error) {
      this.logger.error(
        'Error updating Zoom meeting:',
        (error.response?.data as ZoomErrorResponse) || error.message,
      );
      throw error;
    }
  }

  async deleteMeeting(meetingId: number): Promise<void> {
    try {
      await axios.delete(`${this.baseUrl}/meetings/${meetingId}`, {
        headers: this.headers,
      });
    } catch (error) {
      this.logger.error(
        'Error deleting Zoom meeting:',
        (error.response?.data as ZoomErrorResponse) || error.message,
      );
      throw error;
    }
  }

  async getMeeting(meetingId: number): Promise<ZoomMeetingResponse> {
    try {
      const response = await axios.get<ZoomMeetingResponse>(
        `${this.baseUrl}/meetings/${meetingId}`,
        { headers: this.headers },
      );
      return response.data;
    } catch (error) {
      this.logger.error(
        'Error getting Zoom meeting:',
        (error.response?.data as ZoomErrorResponse) || error.message,
      );
      throw error;
    }
  }

  private generateToken(): void {
    const apiKey = this.configService.get<string>('ZOOM_API_KEY');
    const apiSecret = this.configService.get<string>('ZOOM_API_SECRET');

    const payload = {
      iss: apiKey,
      exp: Math.floor(Date.now() / 1000) + 60 * 60,
    };

    this.token = this.jwtService.sign(payload, {
      secret: apiSecret,
      algorithm: 'HS256',
    });
    this.tokenExpiration = payload.exp;
  }

  private ensureValidToken(): void {
    if (!this.token || Date.now() / 1000 >= this.tokenExpiration - 300) {
      this.generateToken();
    }
  }

  private get headers() {
    this.ensureValidToken();
    return {
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    };
  }
}
