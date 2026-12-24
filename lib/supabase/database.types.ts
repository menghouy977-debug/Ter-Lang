export type PhotoCategory = "trip" | "graduation" | "future" | "other";
export type PhotoVisibility = "public" | "private";
export type PhotoStatus = "pending" | "ready";
export type PhotoContentType = "image/jpeg" | "image/png" | "image/webp";

export type MemoryPhoto = {
  id: string;
  storage_path: string;
  title: string;
  description: string;
  memory_date: string | null;
  category: PhotoCategory;
  visibility: PhotoVisibility;
  content_type: PhotoContentType;
  file_size: number;
  status: PhotoStatus;
  created_by: string;
  created_at: string;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      memory_photos: {
        Row: MemoryPhoto;
        Insert: Omit<MemoryPhoto, "created_at" | "updated_at"> &
          Partial<Pick<MemoryPhoto, "id" | "created_at" | "updated_at">>;
        Update: Partial<MemoryPhoto>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
