export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      albums: {
        Row: {
          created_at: string;
          credit: string;
          genre: string | null;
          id: string;
          owner_id: string;
          reference_tracklist: Json | null;
          title: string;
          updated_at: string;
          year: number | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          credit: string;
          genre?: string | null;
          id?: string;
          owner_id: string;
          reference_tracklist?: Json | null;
          title: string;
          updated_at?: string;
          year?: number | null;
        };
        Update: {
          created_at?: string;
          credit?: string;
          genre?: string | null;
          id?: string;
          owner_id?: string;
          reference_tracklist?: Json | null;
          title?: string;
          updated_at?: string;
          year?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "albums_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["owner_id"];
          },
        ];
      };
      artists: {
        Row: {
          created_at: string;
          id: string;
          name: string;
          owner_id: string;
          sort_name: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          name: string;
          owner_id: string;
          sort_name: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          name?: string;
          owner_id?: string;
          sort_name?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "artists_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["owner_id"];
          },
        ];
      };
      credits: {
        Row: {
          album_id: string;
          artist_id: string;
          created_at: string;
          id: string;
          ordinal: number;
          owner_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          album_id: string;
          artist_id: string;
          created_at?: string;
          id?: string;
          ordinal: number;
          owner_id: string;
          updated_at?: string;
        };
        Update: {
          album_id?: string;
          artist_id?: string;
          created_at?: string;
          id?: string;
          ordinal?: number;
          owner_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "credits_owner_id_album_id_fkey";
            columns: ["owner_id", "album_id"];
            isOneToOne: false;
            referencedRelation: "albums";
            referencedColumns: ["owner_id", "id"];
          },
          {
            foreignKeyName: "credits_owner_id_artist_id_fkey";
            columns: ["owner_id", "artist_id"];
            isOneToOne: false;
            referencedRelation: "artists";
            referencedColumns: ["owner_id", "id"];
          },
        ];
      };
      imports: {
        Row: {
          created_at: string;
          id: string;
          item_id: string;
          owner_id: string;
          raw: NonNullable<Json>;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          item_id: string;
          owner_id: string;
          raw: NonNullable<Json>;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          item_id?: string;
          owner_id?: string;
          raw?: NonNullable<Json>;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "imports_owner_id_item_id_fkey";
            columns: ["owner_id", "item_id"];
            isOneToOne: true;
            referencedRelation: "items";
            referencedColumns: ["owner_id", "id"];
          },
          {
            foreignKeyName: "imports_owner_id_item_id_fkey";
            columns: ["owner_id", "item_id"];
            isOneToOne: true;
            referencedRelation: "library";
            referencedColumns: ["owner_id", "item_id"];
          },
        ];
      };
      items: {
        Row: {
          album_id: string;
          condition: string | null;
          created_at: string;
          external_id: string;
          format: string;
          id: string;
          inventory: number;
          notes: string | null;
          owner_id: string;
          printed: string;
          release_id: string | null;
          shelf: number;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          album_id: string;
          condition?: string | null;
          created_at?: string;
          external_id: string;
          format: string;
          id?: string;
          inventory: number;
          notes?: string | null;
          owner_id: string;
          printed: string;
          release_id?: string | null;
          shelf: number;
          updated_at?: string;
        };
        Update: {
          album_id?: string;
          condition?: string | null;
          created_at?: string;
          external_id?: string;
          format?: string;
          id?: string;
          inventory?: number;
          notes?: string | null;
          owner_id?: string;
          printed?: string;
          release_id?: string | null;
          shelf?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "items_owner_id_album_id_fkey";
            columns: ["owner_id", "album_id"];
            isOneToOne: false;
            referencedRelation: "albums";
            referencedColumns: ["owner_id", "id"];
          },
          {
            foreignKeyName: "items_owner_id_album_id_release_id_fkey";
            columns: ["owner_id", "album_id", "release_id"];
            isOneToOne: false;
            referencedRelation: "releases";
            referencedColumns: ["owner_id", "album_id", "id"];
          },
          {
            foreignKeyName: "items_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["owner_id"];
          },
        ];
      };
      matches: {
        Row: {
          candidates: NonNullable<Json>;
          created_at: string;
          id: string;
          item_id: string;
          locked: boolean;
          owner_id: string;
          selected: string | null;
          status: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          candidates?: NonNullable<Json>;
          created_at?: string;
          id?: string;
          item_id: string;
          locked?: boolean;
          owner_id: string;
          selected?: string | null;
          status: string;
          updated_at?: string;
        };
        Update: {
          candidates?: NonNullable<Json>;
          created_at?: string;
          id?: string;
          item_id?: string;
          locked?: boolean;
          owner_id?: string;
          selected?: string | null;
          status?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "matches_owner_id_item_id_fkey";
            columns: ["owner_id", "item_id"];
            isOneToOne: true;
            referencedRelation: "items";
            referencedColumns: ["owner_id", "id"];
          },
          {
            foreignKeyName: "matches_owner_id_item_id_fkey";
            columns: ["owner_id", "item_id"];
            isOneToOne: true;
            referencedRelation: "library";
            referencedColumns: ["owner_id", "item_id"];
          },
        ];
      };
      preferences: {
        Row: {
          created_at: string;
          owner_id: string;
          settings: NonNullable<Json>;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          owner_id: string;
          settings?: NonNullable<Json>;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          owner_id?: string;
          settings?: NonNullable<Json>;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "preferences_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["owner_id"];
          },
        ];
      };
      profiles: {
        Row: {
          created_at: string;
          owner_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          owner_id: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          owner_id?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      releases: {
        Row: {
          album_id: string;
          barcode: string | null;
          catalog: string | null;
          color: string | null;
          country: string | null;
          created_at: string;
          discs: number | null;
          id: string;
          label: string | null;
          owner_id: string;
          speed: string | null;
          tracks: Json | null;
          updated_at: string;
          year: number | null;
        };
        ComputedFields: never;
        Insert: {
          album_id: string;
          barcode?: string | null;
          catalog?: string | null;
          color?: string | null;
          country?: string | null;
          created_at?: string;
          discs?: number | null;
          id?: string;
          label?: string | null;
          owner_id: string;
          speed?: string | null;
          tracks?: Json | null;
          updated_at?: string;
          year?: number | null;
        };
        Update: {
          album_id?: string;
          barcode?: string | null;
          catalog?: string | null;
          color?: string | null;
          country?: string | null;
          created_at?: string;
          discs?: number | null;
          id?: string;
          label?: string | null;
          owner_id?: string;
          speed?: string | null;
          tracks?: Json | null;
          updated_at?: string;
          year?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "releases_owner_id_album_id_fkey";
            columns: ["owner_id", "album_id"];
            isOneToOne: false;
            referencedRelation: "albums";
            referencedColumns: ["owner_id", "id"];
          },
        ];
      };
    };
    Views: {
      library: {
        Row: {
          added: string;
          album: string;
          artist: string;
          candidates: Json | null;
          coverTitle: string;
          details: Json | null;
          editionYear: number | null;
          format: string;
          genre: string | null;
          id: string;
          inventoryNumber: number;
          item_id: string;
          locked: boolean | null;
          notes: string | null;
          owner_id: string;
          photo: Json | null;
          position: Json | null;
          reference_tracklist: Json | null;
          releaseYear: number | null;
          selected: string | null;
          shelfPosition: number;
          sortArtist: string;
          sourceFile: string | null;
          status: string | null;
          tracks: Json | null;
          version: string;
        };
        ComputedFields: never;
        Relationships: [
          {
            foreignKeyName: "items_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["owner_id"];
          },
        ];
      };
    };
    Functions: {
      save_record: {
        Args: { entry: Json; expected_version: string; record_id: string };
        Returns: string;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
