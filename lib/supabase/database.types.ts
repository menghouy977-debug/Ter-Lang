export type PhotoCategory = "trip" | "graduation" | "future" | "other";
export type PhotoVisibility = "public" | "private";
export type PhotoStatus = "pending" | "ready";
export type PhotoContentType = "image/jpeg" | "image/png" | "image/webp";
export type AlbumVisibility = "public" | "private";
export type AlbumCoverStatus = "pending" | "ready";
export type FestivalVerificationStatus = "awaiting_confirmation" | "verified";

export type MemoryPhoto = {
  id: string;
  storage_path: string;
  title: string;
  description: string;
  memory_date: string | null;
  category: PhotoCategory;
  album_id: string;
  visibility: PhotoVisibility;
  content_type: PhotoContentType;
  file_size: number;
  status: PhotoStatus;
  created_by: string;
  created_at: string;
  updated_at: string;
};

export type MemoryAlbum = {
  id: string;
  name: string;
  slug: string;
  description: string;
  cover_photo_id: string | null;
  cover_upload_id: string | null;
  visibility: AlbumVisibility;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type MemoryAlbumCover = {
  id: string;
  album_id: string;
  storage_path: string;
  content_type: PhotoContentType;
  file_size: number;
  status: AlbumCoverStatus;
  created_by: string;
  created_at: string;
  updated_at: string;
};

export type FestivalCalendarEvent = {
  id: string;
  festival_id: string;
  name_en: string;
  name_km: string;
  start_date: string | null;
  end_date: string | null;
  applicable_year: number;
  source_url: string | null;
  verification_status: FestivalVerificationStatus;
  last_verified_at: string | null;
  theme_id: string;
  priority: number;
  enabled: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      festival_calendar_events: {
        Row: FestivalCalendarEvent;
        Insert: Omit<FestivalCalendarEvent, "id" | "created_at" | "updated_at"> &
          Partial<Pick<FestivalCalendarEvent, "id" | "created_at" | "updated_at">>;
        Update: Partial<FestivalCalendarEvent>;
        Relationships: [];
      };
      memory_album_covers: {
        Row: MemoryAlbumCover;
        Insert: Omit<MemoryAlbumCover, "created_at" | "updated_at"> &
          Partial<Pick<MemoryAlbumCover, "id" | "created_at" | "updated_at">>;
        Update: Partial<MemoryAlbumCover>;
        Relationships: [];
      };
      memory_albums: {
        Row: MemoryAlbum;
        Insert: Omit<MemoryAlbum, "created_at" | "updated_at"> &
          Partial<Pick<MemoryAlbum, "id" | "created_at" | "updated_at">>;
        Update: Partial<MemoryAlbum>;
        Relationships: [];
      };
      memory_photos: {
        Row: MemoryPhoto;
        Insert: Omit<MemoryPhoto, "created_at" | "updated_at"> &
          Partial<Pick<MemoryPhoto, "id" | "created_at" | "updated_at">>;
        Update: Partial<MemoryPhoto>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      record_site_analytics: { Args: {p_device:string;p_visit:boolean}; Returns:boolean };
      site_analytics_summary: { Args: {p_days:number}; Returns:import("../analytics/metrics").AnalyticsSummary };
      set_site_analytics_enabled: { Args: {p_enabled:boolean}; Returns:boolean };
      admin_reorder_memory_albums: {
        Args: { album_ids: string[] };
        Returns: undefined;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
