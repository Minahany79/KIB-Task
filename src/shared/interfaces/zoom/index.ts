export interface ZoomMeetingSettings {
  host_video?: boolean;
  participant_video?: boolean;
  join_before_host?: boolean;
  mute_upon_entry?: boolean;
  waiting_room?: boolean;
}

export interface CreateMeetingDto {
  topic: string;
  start_time?: string;
  duration?: number;
  password?: string;
  settings?: ZoomMeetingSettings;
}

export interface UpdateMeetingDto extends Partial<CreateMeetingDto> {}

export interface ZoomMeetingResponse {
  uuid: string;
  id: number;
  host_id: string;
  topic: string;
  type: number;
  status: string;
  start_time: string;
  duration: number;
  timezone: string;
  password?: string;
  join_url: string;
  settings: ZoomMeetingSettings;
  created_at: string;
}

export interface ZoomMeetingListResponse {
  page_count: number;
  page_number: number;
  page_size: number;
  total_records: number;
  meetings: ZoomMeetingResponse[];
}

export interface ZoomErrorResponse {
  code: number;
  message: string;
  errors?: {
    field: string;
    message: string;
  }[];
}
