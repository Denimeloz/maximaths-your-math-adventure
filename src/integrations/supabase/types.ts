export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      academic_years: {
        Row: {
          created_at: string
          display_order: number
          end_year: number
          id: string
          is_active: boolean
          label: string
          start_year: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_order?: number
          end_year: number
          id?: string
          is_active?: boolean
          label: string
          start_year: number
        }
        Update: {
          created_at?: string
          display_order?: number
          end_year?: number
          id?: string
          is_active?: boolean
          label?: string
          start_year?: number
        }
        Relationships: []
      }
      activities: {
        Row: {
          academic_year_id: string | null
          correction_url: string | null
          created_at: string
          description: string | null
          file_url: string | null
          id: string
          is_published: boolean
          level: string
          order_index: number
          resource_links: NonNullable<Json>
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_year_id?: string | null
          correction_url?: string | null
          created_at?: string
          description?: string | null
          file_url?: string | null
          id?: string
          is_published?: boolean
          level: string
          order_index?: number
          resource_links?: NonNullable<Json>
          title: string
          updated_at?: string
        }
        Update: {
          academic_year_id?: string | null
          correction_url?: string | null
          created_at?: string
          description?: string | null
          file_url?: string | null
          id?: string
          is_published?: boolean
          level?: string
          order_index?: number
          resource_links?: NonNullable<Json>
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "activities_academic_year_id_fkey"
            columns: ["academic_year_id"]
            isOneToOne: false
            referencedRelation: "academic_years"
            referencedColumns: ["id"]
          },
        ]
      }
      assignments: {
        Row: {
          academic_year_id: string | null
          allow_late_submission: boolean
          chapter_id: string | null
          correction_url: string | null
          course_id: string | null
          created_at: string
          description: string | null
          due_date: string | null
          file_url: string | null
          id: string
          instructions: string | null
          is_published: boolean
          level: string | null
          max_points: number
          order_index: number
          resource_links: NonNullable<Json>
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_year_id?: string | null
          allow_late_submission?: boolean
          chapter_id?: string | null
          correction_url?: string | null
          course_id?: string | null
          created_at?: string
          description?: string | null
          due_date?: string | null
          file_url?: string | null
          id?: string
          instructions?: string | null
          is_published?: boolean
          level?: string | null
          max_points?: number
          order_index?: number
          resource_links?: NonNullable<Json>
          title: string
          updated_at?: string
        }
        Update: {
          academic_year_id?: string | null
          allow_late_submission?: boolean
          chapter_id?: string | null
          correction_url?: string | null
          course_id?: string | null
          created_at?: string
          description?: string | null
          due_date?: string | null
          file_url?: string | null
          id?: string
          instructions?: string | null
          is_published?: boolean
          level?: string | null
          max_points?: number
          order_index?: number
          resource_links?: NonNullable<Json>
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "assignments_academic_year_id_fkey"
            columns: ["academic_year_id"]
            isOneToOne: false
            referencedRelation: "academic_years"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assignments_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "chapters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assignments_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      automatisms: {
        Row: {
          academic_year_id: string | null
          canva_embed_url: string | null
          chapter: string | null
          created_at: string
          description: string | null
          display_order: number
          file_name: string | null
          file_url: string | null
          id: string
          is_published: boolean
          level: string
          thumbnail_url: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_year_id?: string | null
          canva_embed_url?: string | null
          chapter?: string | null
          created_at?: string
          description?: string | null
          display_order?: number
          file_name?: string | null
          file_url?: string | null
          id?: string
          is_published?: boolean
          level: string
          thumbnail_url?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          academic_year_id?: string | null
          canva_embed_url?: string | null
          chapter?: string | null
          created_at?: string
          description?: string | null
          display_order?: number
          file_name?: string | null
          file_url?: string | null
          id?: string
          is_published?: boolean
          level?: string
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "automatisms_academic_year_id_fkey"
            columns: ["academic_year_id"]
            isOneToOne: false
            referencedRelation: "academic_years"
            referencedColumns: ["id"]
          },
        ]
      }
      chapter_podcasts: {
        Row: {
          audio_url: string
          chapter_id: string
          created_at: string
          description: string | null
          display_order: number
          duration_seconds: number | null
          id: string
          is_published: boolean
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          audio_url: string
          chapter_id: string
          created_at?: string
          description?: string | null
          display_order?: number
          duration_seconds?: number | null
          id?: string
          is_published?: boolean
          title: string
          updated_at?: string
        }
        Update: {
          audio_url?: string
          chapter_id?: string
          created_at?: string
          description?: string | null
          display_order?: number
          duration_seconds?: number | null
          id?: string
          is_published?: boolean
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "chapter_podcasts_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "tab_chapters"
            referencedColumns: ["id"]
          },
        ]
      }
      chapter_resources: {
        Row: {
          chapter_id: string
          correction_url: string | null
          created_at: string
          description: string | null
          display_order: number
          id: string
          is_published: boolean
          kind: string
          section: string
          title: string
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          chapter_id: string
          correction_url?: string | null
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          is_published?: boolean
          kind: string
          section: string
          title: string
          updated_at?: string
          url: string
        }
        Update: {
          chapter_id?: string
          correction_url?: string | null
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          is_published?: boolean
          kind?: string
          section?: string
          title?: string
          updated_at?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "chapter_resources_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "tab_chapters"
            referencedColumns: ["id"]
          },
        ]
      }
      chapters: {
        Row: {
          content: string | null
          course_id: string
          created_at: string
          description: string | null
          id: string
          is_published: boolean
          order_index: number
          title: string
          updated_at: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          course_id: string
          created_at?: string
          description?: string | null
          id?: string
          is_published?: boolean
          order_index?: number
          title: string
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          content?: string | null
          course_id?: string
          created_at?: string
          description?: string | null
          id?: string
          is_published?: boolean
          order_index?: number
          title?: string
          updated_at?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chapters_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      class_info: {
        Row: {
          academic_year_id: string | null
          content: string | null
          created_at: string
          file_url: string | null
          file_urls: Json | null
          id: string
          is_published: boolean
          level: string
          order_index: number
          resource_links: NonNullable<Json>
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_year_id?: string | null
          content?: string | null
          created_at?: string
          file_url?: string | null
          file_urls?: Json | null
          id?: string
          is_published?: boolean
          level: string
          order_index?: number
          resource_links?: NonNullable<Json>
          title: string
          updated_at?: string
        }
        Update: {
          academic_year_id?: string | null
          content?: string | null
          created_at?: string
          file_url?: string | null
          file_urls?: Json | null
          id?: string
          is_published?: boolean
          level?: string
          order_index?: number
          resource_links?: NonNullable<Json>
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_info_academic_year_id_fkey"
            columns: ["academic_year_id"]
            isOneToOne: false
            referencedRelation: "academic_years"
            referencedColumns: ["id"]
          },
        ]
      }
      class_photos: {
        Row: {
          academic_year_id: string | null
          created_at: string
          description: string | null
          id: string
          image_urls: Json | null
          is_published: boolean
          level: string
          order_index: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_year_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image_urls?: Json | null
          is_published?: boolean
          level: string
          order_index?: number
          title: string
          updated_at?: string
        }
        Update: {
          academic_year_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image_urls?: Json | null
          is_published?: boolean
          level?: string
          order_index?: number
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_photos_academic_year_id_fkey"
            columns: ["academic_year_id"]
            isOneToOne: false
            referencedRelation: "academic_years"
            referencedColumns: ["id"]
          },
        ]
      }
      club_activities: {
        Row: {
          created_at: string
          description: string | null
          icon: string | null
          id: string
          is_published: boolean
          order_index: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          is_published?: boolean
          order_index?: number
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          is_published?: boolean
          order_index?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      club_subjects: {
        Row: {
          activity_id: string
          correction_url: string | null
          created_at: string
          description: string | null
          file_url: string | null
          id: string
          is_published: boolean
          order_index: number
          resource_links: NonNullable<Json>
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activity_id: string
          correction_url?: string | null
          created_at?: string
          description?: string | null
          file_url?: string | null
          id?: string
          is_published?: boolean
          order_index?: number
          resource_links?: NonNullable<Json>
          title: string
          updated_at?: string
        }
        Update: {
          activity_id?: string
          correction_url?: string | null
          created_at?: string
          description?: string | null
          file_url?: string | null
          id?: string
          is_published?: boolean
          order_index?: number
          resource_links?: NonNullable<Json>
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "club_subjects_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "club_activities"
            referencedColumns: ["id"]
          },
        ]
      }
      course_files: {
        Row: {
          chapter_id: string | null
          course_id: string | null
          created_at: string
          description: string | null
          file_size: number | null
          file_type: string
          file_url: string
          id: string
          is_published: boolean
          order_index: number
          title: string
        }
        ComputedFields: never
        Insert: {
          chapter_id?: string | null
          course_id?: string | null
          created_at?: string
          description?: string | null
          file_size?: number | null
          file_type: string
          file_url: string
          id?: string
          is_published?: boolean
          order_index?: number
          title: string
        }
        Update: {
          chapter_id?: string | null
          course_id?: string | null
          created_at?: string
          description?: string | null
          file_size?: number | null
          file_type?: string
          file_url?: string
          id?: string
          is_published?: boolean
          order_index?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_files_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "chapters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_files_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      courses: {
        Row: {
          academic_year_id: string | null
          category: string
          created_at: string
          description: string | null
          game_links: Json | null
          game_url: string | null
          id: string
          image_url: string | null
          is_published: boolean
          level: Database["public"]["Enums"]["course_level"]
          order_index: number
          pdf_url: string | null
          resource_links: NonNullable<Json>
          title: string
          updated_at: string
          video_links: Json | null
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          academic_year_id?: string | null
          category?: string
          created_at?: string
          description?: string | null
          game_links?: Json | null
          game_url?: string | null
          id?: string
          image_url?: string | null
          is_published?: boolean
          level: Database["public"]["Enums"]["course_level"]
          order_index?: number
          pdf_url?: string | null
          resource_links?: NonNullable<Json>
          title: string
          updated_at?: string
          video_links?: Json | null
          video_url?: string | null
        }
        Update: {
          academic_year_id?: string | null
          category?: string
          created_at?: string
          description?: string | null
          game_links?: Json | null
          game_url?: string | null
          id?: string
          image_url?: string | null
          is_published?: boolean
          level?: Database["public"]["Enums"]["course_level"]
          order_index?: number
          pdf_url?: string | null
          resource_links?: NonNullable<Json>
          title?: string
          updated_at?: string
          video_links?: Json | null
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "courses_academic_year_id_fkey"
            columns: ["academic_year_id"]
            isOneToOne: false
            referencedRelation: "academic_years"
            referencedColumns: ["id"]
          },
        ]
      }
      dnb_content: {
        Row: {
          academic_year_id: string | null
          category: string
          content: string | null
          correction_url: string | null
          created_at: string
          description: string | null
          file_url: string | null
          id: string
          is_published: boolean
          order_index: number
          resource_links: NonNullable<Json>
          title: string
          updated_at: string
          year: number | null
        }
        ComputedFields: never
        Insert: {
          academic_year_id?: string | null
          category?: string
          content?: string | null
          correction_url?: string | null
          created_at?: string
          description?: string | null
          file_url?: string | null
          id?: string
          is_published?: boolean
          order_index?: number
          resource_links?: NonNullable<Json>
          title: string
          updated_at?: string
          year?: number | null
        }
        Update: {
          academic_year_id?: string | null
          category?: string
          content?: string | null
          correction_url?: string | null
          created_at?: string
          description?: string | null
          file_url?: string | null
          id?: string
          is_published?: boolean
          order_index?: number
          resource_links?: NonNullable<Json>
          title?: string
          updated_at?: string
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "dnb_content_academic_year_id_fkey"
            columns: ["academic_year_id"]
            isOneToOne: false
            referencedRelation: "academic_years"
            referencedColumns: ["id"]
          },
        ]
      }
      dnb_revision_resources: {
        Row: {
          academic_year_id: string | null
          created_at: string
          description: string | null
          file_name: string | null
          file_url: string | null
          id: string
          is_published: boolean
          order_index: number
          resource_links: NonNullable<Json>
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_year_id?: string | null
          created_at?: string
          description?: string | null
          file_name?: string | null
          file_url?: string | null
          id?: string
          is_published?: boolean
          order_index?: number
          resource_links?: NonNullable<Json>
          title: string
          updated_at?: string
        }
        Update: {
          academic_year_id?: string | null
          created_at?: string
          description?: string | null
          file_name?: string | null
          file_url?: string | null
          id?: string
          is_published?: boolean
          order_index?: number
          resource_links?: NonNullable<Json>
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "dnb_revision_resources_academic_year_id_fkey"
            columns: ["academic_year_id"]
            isOneToOne: false
            referencedRelation: "academic_years"
            referencedColumns: ["id"]
          },
        ]
      }
      dossier_exercices: {
        Row: {
          chapitre_id: string
          dossier_id: string
          exercice_id: string
          id: string
          ordre: number
        }
        ComputedFields: never
        Insert: {
          chapitre_id: string
          dossier_id: string
          exercice_id: string
          id?: string
          ordre?: number
        }
        Update: {
          chapitre_id?: string
          dossier_id?: string
          exercice_id?: string
          id?: string
          ordre?: number
        }
        Relationships: [
          {
            foreignKeyName: "dossier_exercices_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "dossiers"
            referencedColumns: ["id"]
          },
        ]
      }
      dossiers: {
        Row: {
          classe: string
          created_at: string
          created_by: string | null
          date_limite: string | null
          description: string
          id: string
          publie: boolean
          titre: string
        }
        ComputedFields: never
        Insert: {
          classe: string
          created_at?: string
          created_by?: string | null
          date_limite?: string | null
          description?: string
          id?: string
          publie?: boolean
          titre: string
        }
        Update: {
          classe?: string
          created_at?: string
          created_by?: string | null
          date_limite?: string | null
          description?: string
          id?: string
          publie?: boolean
          titre?: string
        }
        Relationships: []
      }
      evaluations: {
        Row: {
          academic_year_id: string | null
          chapter_id: string | null
          correction_url: string | null
          course_id: string | null
          created_at: string
          description: string | null
          duration_minutes: number | null
          file_url: string | null
          id: string
          instructions: string | null
          is_published: boolean
          level: string | null
          max_points: number
          order_index: number
          resource_links: NonNullable<Json>
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_year_id?: string | null
          chapter_id?: string | null
          correction_url?: string | null
          course_id?: string | null
          created_at?: string
          description?: string | null
          duration_minutes?: number | null
          file_url?: string | null
          id?: string
          instructions?: string | null
          is_published?: boolean
          level?: string | null
          max_points?: number
          order_index?: number
          resource_links?: NonNullable<Json>
          title: string
          updated_at?: string
        }
        Update: {
          academic_year_id?: string | null
          chapter_id?: string | null
          correction_url?: string | null
          course_id?: string | null
          created_at?: string
          description?: string | null
          duration_minutes?: number | null
          file_url?: string | null
          id?: string
          instructions?: string | null
          is_published?: boolean
          level?: string | null
          max_points?: number
          order_index?: number
          resource_links?: NonNullable<Json>
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "evaluations_academic_year_id_fkey"
            columns: ["academic_year_id"]
            isOneToOne: false
            referencedRelation: "academic_years"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evaluations_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "chapters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evaluations_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      exercice_series: {
        Row: {
          chapitre_id: string
          created_at: string
          dossier_id: string | null
          exercice_id: string
          graine: number | null
          id: string
          score: number
          score_max: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chapitre_id: string
          created_at?: string
          dossier_id?: string | null
          exercice_id: string
          graine?: number | null
          id?: string
          score: number
          score_max: number
          user_id: string
        }
        Update: {
          chapitre_id?: string
          created_at?: string
          dossier_id?: string | null
          exercice_id?: string
          graine?: number | null
          id?: string
          score?: number
          score_max?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "exercice_series_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "dossiers"
            referencedColumns: ["id"]
          },
        ]
      }
      exercises: {
        Row: {
          answer: string | null
          chapter_id: string | null
          correction_url: string | null
          course_id: string | null
          created_at: string
          difficulty: number
          explanation: string | null
          file_url: string | null
          id: string
          is_published: boolean
          order_index: number
          points: number
          question: string | null
          resource_links: NonNullable<Json>
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answer?: string | null
          chapter_id?: string | null
          correction_url?: string | null
          course_id?: string | null
          created_at?: string
          difficulty?: number
          explanation?: string | null
          file_url?: string | null
          id?: string
          is_published?: boolean
          order_index?: number
          points?: number
          question?: string | null
          resource_links?: NonNullable<Json>
          title: string
          updated_at?: string
        }
        Update: {
          answer?: string | null
          chapter_id?: string | null
          correction_url?: string | null
          course_id?: string | null
          created_at?: string
          difficulty?: number
          explanation?: string | null
          file_url?: string | null
          id?: string
          is_published?: boolean
          order_index?: number
          points?: number
          question?: string | null
          resource_links?: NonNullable<Json>
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "exercises_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "chapters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exercises_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      games_genially: {
        Row: {
          academic_year_id: string | null
          created_at: string
          description: string | null
          file_url: string | null
          id: string
          is_published: boolean
          level: string
          links: Json | null
          order_index: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_year_id?: string | null
          created_at?: string
          description?: string | null
          file_url?: string | null
          id?: string
          is_published?: boolean
          level: string
          links?: Json | null
          order_index?: number
          title: string
          updated_at?: string
        }
        Update: {
          academic_year_id?: string | null
          created_at?: string
          description?: string | null
          file_url?: string | null
          id?: string
          is_published?: boolean
          level?: string
          links?: Json | null
          order_index?: number
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "games_genially_academic_year_id_fkey"
            columns: ["academic_year_id"]
            isOneToOne: false
            referencedRelation: "academic_years"
            referencedColumns: ["id"]
          },
        ]
      }
      lessons: {
        Row: {
          chapter_id: string | null
          content: string
          course_id: string | null
          created_at: string
          id: string
          is_published: boolean
          order_index: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          chapter_id?: string | null
          content: string
          course_id?: string | null
          created_at?: string
          id?: string
          is_published?: boolean
          order_index?: number
          title: string
          updated_at?: string
        }
        Update: {
          chapter_id?: string | null
          content?: string
          course_id?: string | null
          created_at?: string
          id?: string
          is_published?: boolean
          order_index?: number
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lessons_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "chapters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lessons_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      parent_resources: {
        Row: {
          academic_year_id: string | null
          category: string
          created_at: string
          description: string | null
          file_name: string | null
          file_url: string | null
          id: string
          is_published: boolean
          order_index: number
          resource_links: NonNullable<Json>
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_year_id?: string | null
          category?: string
          created_at?: string
          description?: string | null
          file_name?: string | null
          file_url?: string | null
          id?: string
          is_published?: boolean
          order_index?: number
          resource_links?: NonNullable<Json>
          title: string
          updated_at?: string
        }
        Update: {
          academic_year_id?: string | null
          category?: string
          created_at?: string
          description?: string | null
          file_name?: string | null
          file_url?: string | null
          id?: string
          is_published?: boolean
          order_index?: number
          resource_links?: NonNullable<Json>
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "parent_resources_academic_year_id_fkey"
            columns: ["academic_year_id"]
            isOneToOne: false
            referencedRelation: "academic_years"
            referencedColumns: ["id"]
          },
        ]
      }
      pending_notifications: {
        Row: {
          created_at: string
          id: number
          level: string | null
          row_id: string
          sent_at: string | null
          source_table: string
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          level?: string | null
          row_id: string
          sent_at?: string | null
          source_table: string
          title: string
        }
        Update: {
          created_at?: string
          id?: number
          level?: string | null
          row_id?: string
          sent_at?: string | null
          source_table?: string
          title?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          access_until: string | null
          account_type: string | null
          admin_note: string | null
          avatar_url: string | null
          bio: string | null
          city: string | null
          classes: string[]
          country: string | null
          created_at: string
          email: string
          first_name: string
          id: string
          jules_verne: boolean
          last_name: string
          level: string | null
          phone: string | null
          profession: string | null
          school: string | null
          signup_link_id: string | null
          updated_at: string
          user_id: string
          username: string | null
        }
        ComputedFields: never
        Insert: {
          access_until?: string | null
          account_type?: string | null
          admin_note?: string | null
          avatar_url?: string | null
          bio?: string | null
          city?: string | null
          classes?: string[]
          country?: string | null
          created_at?: string
          email: string
          first_name: string
          id?: string
          jules_verne?: boolean
          last_name: string
          level?: string | null
          phone?: string | null
          profession?: string | null
          school?: string | null
          signup_link_id?: string | null
          updated_at?: string
          user_id: string
          username?: string | null
        }
        Update: {
          access_until?: string | null
          account_type?: string | null
          admin_note?: string | null
          avatar_url?: string | null
          bio?: string | null
          city?: string | null
          classes?: string[]
          country?: string | null
          created_at?: string
          email?: string
          first_name?: string
          id?: string
          jules_verne?: boolean
          last_name?: string
          level?: string | null
          phone?: string | null
          profession?: string | null
          school?: string | null
          signup_link_id?: string | null
          updated_at?: string
          user_id?: string
          username?: string | null
        }
        Relationships: []
      }
      push_send_log: {
        Row: {
          body: string | null
          delivered: number
          details: Json | null
          devices: number
          failed: number
          id: number
          kind: string
          sent_at: string
          title: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          delivered?: number
          details?: Json | null
          devices?: number
          failed?: number
          id?: number
          kind: string
          sent_at?: string
          title: string
        }
        Update: {
          body?: string | null
          delivered?: number
          details?: Json | null
          devices?: number
          failed?: number
          id?: number
          kind?: string
          sent_at?: string
          title?: string
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          last_seen_at: string
          level: string | null
          p256dh: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          last_seen_at?: string
          level?: string | null
          p256dh: string
          user_agent?: string | null
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          last_seen_at?: string
          level?: string | null
          p256dh?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      quiz_direct_joueurs: {
        Row: {
          avatar: string
          created_at: string
          direct_id: string
          id: string
          jeton: string
          pseudo: string
          retire: boolean
          score: number
          serie: number
          serie_index: number
        }
        ComputedFields: never
        Insert: {
          avatar?: string
          created_at?: string
          direct_id: string
          id?: string
          jeton: string
          pseudo: string
          retire?: boolean
          score?: number
          serie?: number
          serie_index?: number
        }
        Update: {
          avatar?: string
          created_at?: string
          direct_id?: string
          id?: string
          jeton?: string
          pseudo?: string
          retire?: boolean
          score?: number
          serie?: number
          serie_index?: number
        }
        Relationships: [
          {
            foreignKeyName: "quiz_direct_joueurs_direct_id_fkey"
            columns: ["direct_id"]
            isOneToOne: false
            referencedRelation: "quiz_directs"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_direct_reponses: {
        Row: {
          direct_id: string
          joueur_id: string
          juste: boolean
          numero: number
          points: number
        }
        ComputedFields: never
        Insert: {
          direct_id: string
          joueur_id: string
          juste: boolean
          numero: number
          points: number
        }
        Update: {
          direct_id?: string
          joueur_id?: string
          juste?: boolean
          numero?: number
          points?: number
        }
        Relationships: [
          {
            foreignKeyName: "quiz_direct_reponses_direct_id_fkey"
            columns: ["direct_id"]
            isOneToOne: false
            referencedRelation: "quiz_directs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quiz_direct_reponses_joueur_id_fkey"
            columns: ["joueur_id"]
            isOneToOne: false
            referencedRelation: "quiz_direct_joueurs"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_directs: {
        Row: {
          code: string
          createur: string
          cree: number
          debut: number
          fin: number
          fini: boolean
          id: string
          level: string
          mode: string
          numero: number
          question_ids: string[]
          secondes: number
        }
        ComputedFields: never
        Insert: {
          code: string
          createur: string
          cree: number
          debut?: number
          fin?: number
          fini?: boolean
          id?: string
          level: string
          mode: string
          numero?: number
          question_ids: string[]
          secondes: number
        }
        Update: {
          code?: string
          createur?: string
          cree?: number
          debut?: number
          fin?: number
          fini?: boolean
          id?: string
          level?: string
          mode?: string
          numero?: number
          question_ids?: string[]
          secondes?: number
        }
        Relationships: []
      }
      quiz_parties: {
        Row: {
          created_at: string
          id: string
          level: string
          question_ids: string[]
          reprise: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          level: string
          question_ids: string[]
          reprise?: boolean
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          level?: string
          question_ids?: string[]
          reprise?: boolean
          user_id?: string
        }
        Relationships: []
      }
      quiz_questions: {
        Row: {
          a_retenir: string
          automatism_id: string | null
          champs: NonNullable<Json>
          code: string
          corrigee_le: string | null
          created_at: string
          enonce: string
          figure: string | null
          hidden: boolean
          hors_serie: boolean
          id: string
          level: string
          position: number
          solution: string
          theme: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          a_retenir?: string
          automatism_id?: string | null
          champs: NonNullable<Json>
          code: string
          corrigee_le?: string | null
          created_at?: string
          enonce: string
          figure?: string | null
          hidden?: boolean
          hors_serie?: boolean
          id?: string
          level: string
          position?: number
          solution: string
          theme: string
          updated_at?: string
        }
        Update: {
          a_retenir?: string
          automatism_id?: string | null
          champs?: NonNullable<Json>
          code?: string
          corrigee_le?: string | null
          created_at?: string
          enonce?: string
          figure?: string | null
          hidden?: boolean
          hors_serie?: boolean
          id?: string
          level?: string
          position?: number
          solution?: string
          theme?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_questions_automatism_id_fkey"
            columns: ["automatism_id"]
            isOneToOne: false
            referencedRelation: "automatisms"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_questions_historique: {
        Row: {
          a_retenir: string
          auteur: string | null
          champs: NonNullable<Json>
          created_at: string
          enonce: string
          figure: string | null
          id: string
          question_id: string
          solution: string
        }
        ComputedFields: never
        Insert: {
          a_retenir?: string
          auteur?: string | null
          champs: NonNullable<Json>
          created_at?: string
          enonce: string
          figure?: string | null
          id?: string
          question_id: string
          solution: string
        }
        Update: {
          a_retenir?: string
          auteur?: string | null
          champs?: NonNullable<Json>
          created_at?: string
          enonce?: string
          figure?: string | null
          id?: string
          question_id?: string
          solution?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_questions_historique_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "quiz_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quiz_questions_historique_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "quiz_questions_publiees"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_reglages: {
        Row: {
          connexion_obligatoire: boolean
          essais: number
          id: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          connexion_obligatoire?: boolean
          essais?: number
          id?: boolean
          updated_at?: string
        }
        Update: {
          connexion_obligatoire?: boolean
          essais?: number
          id?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      quiz_reponses: {
        Row: {
          created_at: string
          juste: boolean
          partie_id: string
          question_id: string
          saisies: string[]
          theme: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          juste: boolean
          partie_id: string
          question_id: string
          saisies?: string[]
          theme: string
          user_id: string
        }
        Update: {
          created_at?: string
          juste?: boolean
          partie_id?: string
          question_id?: string
          saisies?: string[]
          theme?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_reponses_partie_id_fkey"
            columns: ["partie_id"]
            isOneToOne: false
            referencedRelation: "quiz_notes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quiz_reponses_partie_id_fkey"
            columns: ["partie_id"]
            isOneToOne: false
            referencedRelation: "quiz_parties"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_signalements: {
        Row: {
          created_at: string
          id: string
          message: string
          question_id: string
          saisies: string[]
          traite: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message?: string
          question_id: string
          saisies?: string[]
          traite?: boolean
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          question_id?: string
          saisies?: string[]
          traite?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "quiz_signalements_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "quiz_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quiz_signalements_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "quiz_questions_publiees"
            referencedColumns: ["id"]
          },
        ]
      }
      revision_path_files: {
        Row: {
          academic_year_id: string
          created_at: string
          description: string | null
          file_name: string | null
          file_url: string | null
          id: string
          level: string
          resource_links: NonNullable<Json>
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_year_id: string
          created_at?: string
          description?: string | null
          file_name?: string | null
          file_url?: string | null
          id?: string
          level: string
          resource_links?: NonNullable<Json>
          title?: string | null
          updated_at?: string
        }
        Update: {
          academic_year_id?: string
          created_at?: string
          description?: string | null
          file_name?: string | null
          file_url?: string | null
          id?: string
          level?: string
          resource_links?: NonNullable<Json>
          title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "revision_path_files_academic_year_id_fkey"
            columns: ["academic_year_id"]
            isOneToOne: false
            referencedRelation: "academic_years"
            referencedColumns: ["id"]
          },
        ]
      }
      revision_path_resources: {
        Row: {
          academic_year_id: string | null
          correction_url: string | null
          created_at: string
          description: string | null
          display_order: number
          files: NonNullable<Json>
          id: string
          is_published: boolean
          kind: string
          level: string
          step: number
          title: string
          updated_at: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          academic_year_id?: string | null
          correction_url?: string | null
          created_at?: string
          description?: string | null
          display_order?: number
          files?: NonNullable<Json>
          id?: string
          is_published?: boolean
          kind: string
          level: string
          step?: number
          title: string
          updated_at?: string
          url?: string | null
        }
        Update: {
          academic_year_id?: string | null
          correction_url?: string | null
          created_at?: string
          description?: string | null
          display_order?: number
          files?: NonNullable<Json>
          id?: string
          is_published?: boolean
          kind?: string
          level?: string
          step?: number
          title?: string
          updated_at?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "revision_path_resources_academic_year_id_fkey"
            columns: ["academic_year_id"]
            isOneToOne: false
            referencedRelation: "academic_years"
            referencedColumns: ["id"]
          },
        ]
      }
      signup_links: {
        Row: {
          account_type: string
          active: boolean
          classe: string
          code: string
          created_at: string
          created_by: string | null
          expires_at: string
          id: string
          jules_verne: boolean
          label: string
          max_uses: number
          uses: number
        }
        ComputedFields: never
        Insert: {
          account_type?: string
          active?: boolean
          classe: string
          code: string
          created_at?: string
          created_by?: string | null
          expires_at: string
          id?: string
          jules_verne?: boolean
          label?: string
          max_uses?: number
          uses?: number
        }
        Update: {
          account_type?: string
          active?: boolean
          classe?: string
          code?: string
          created_at?: string
          created_by?: string | null
          expires_at?: string
          id?: string
          jules_verne?: boolean
          label?: string
          max_uses?: number
          uses?: number
        }
        Relationships: []
      }
      site_labels: {
        Row: {
          academic_year_id: string | null
          created_at: string | null
          id: string
          key: string
          label: string
        }
        ComputedFields: never
        Insert: {
          academic_year_id?: string | null
          created_at?: string | null
          id?: string
          key: string
          label: string
        }
        Update: {
          academic_year_id?: string | null
          created_at?: string | null
          id?: string
          key?: string
          label?: string
        }
        Relationships: []
      }
      spiral_resources: {
        Row: {
          academic_year_id: string | null
          created_at: string
          description: string | null
          external_url: string | null
          file_name: string | null
          file_url: string | null
          id: string
          is_published: boolean
          level: string
          order_index: number
          resource_links: NonNullable<Json>
          resource_type: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_year_id?: string | null
          created_at?: string
          description?: string | null
          external_url?: string | null
          file_name?: string | null
          file_url?: string | null
          id?: string
          is_published?: boolean
          level: string
          order_index?: number
          resource_links?: NonNullable<Json>
          resource_type?: string
          title: string
          updated_at?: string
        }
        Update: {
          academic_year_id?: string | null
          created_at?: string
          description?: string | null
          external_url?: string | null
          file_name?: string | null
          file_url?: string | null
          id?: string
          is_published?: boolean
          level?: string
          order_index?: number
          resource_links?: NonNullable<Json>
          resource_type?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "spiral_resources_academic_year_id_fkey"
            columns: ["academic_year_id"]
            isOneToOne: false
            referencedRelation: "academic_years"
            referencedColumns: ["id"]
          },
        ]
      }
      tab_chapters: {
        Row: {
          academic_year_id: string | null
          created_at: string
          description: string | null
          display_order: number
          id: string
          is_published: boolean
          level: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_year_id?: string | null
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          is_published?: boolean
          level: string
          title: string
          updated_at?: string
        }
        Update: {
          academic_year_id?: string | null
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          is_published?: boolean
          level?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tab_chapters_academic_year_id_fkey"
            columns: ["academic_year_id"]
            isOneToOne: false
            referencedRelation: "academic_years"
            referencedColumns: ["id"]
          },
        ]
      }
      training_exercises: {
        Row: {
          academic_year_id: string | null
          correction_url: string | null
          created_at: string
          description: string | null
          file_url: string | null
          id: string
          is_published: boolean
          level: string
          order_index: number
          resource_links: NonNullable<Json>
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_year_id?: string | null
          correction_url?: string | null
          created_at?: string
          description?: string | null
          file_url?: string | null
          id?: string
          is_published?: boolean
          level: string
          order_index?: number
          resource_links?: NonNullable<Json>
          title: string
          updated_at?: string
        }
        Update: {
          academic_year_id?: string | null
          correction_url?: string | null
          created_at?: string
          description?: string | null
          file_url?: string | null
          id?: string
          is_published?: boolean
          level?: string
          order_index?: number
          resource_links?: NonNullable<Json>
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "training_exercises_academic_year_id_fkey"
            columns: ["academic_year_id"]
            isOneToOne: false
            referencedRelation: "academic_years"
            referencedColumns: ["id"]
          },
        ]
      }
      training_tests: {
        Row: {
          academic_year_id: string | null
          correction_url: string | null
          created_at: string
          description: string | null
          file_url: string | null
          id: string
          is_published: boolean
          level: string
          order_index: number
          resource_links: NonNullable<Json>
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_year_id?: string | null
          correction_url?: string | null
          created_at?: string
          description?: string | null
          file_url?: string | null
          id?: string
          is_published?: boolean
          level: string
          order_index?: number
          resource_links?: NonNullable<Json>
          title: string
          updated_at?: string
        }
        Update: {
          academic_year_id?: string | null
          correction_url?: string | null
          created_at?: string
          description?: string | null
          file_url?: string | null
          id?: string
          is_published?: boolean
          level?: string
          order_index?: number
          resource_links?: NonNullable<Json>
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "training_tests_academic_year_id_fkey"
            columns: ["academic_year_id"]
            isOneToOne: false
            referencedRelation: "academic_years"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      videos: {
        Row: {
          chapter_id: string | null
          course_id: string | null
          created_at: string
          description: string | null
          duration_seconds: number | null
          id: string
          is_published: boolean
          order_index: number
          title: string
          video_url: string
        }
        ComputedFields: never
        Insert: {
          chapter_id?: string | null
          course_id?: string | null
          created_at?: string
          description?: string | null
          duration_seconds?: number | null
          id?: string
          is_published?: boolean
          order_index?: number
          title: string
          video_url: string
        }
        Update: {
          chapter_id?: string | null
          course_id?: string | null
          created_at?: string
          description?: string | null
          duration_seconds?: number | null
          id?: string
          is_published?: boolean
          order_index?: number
          title?: string
          video_url?: string
        }
        Relationships: [
          {
            foreignKeyName: "videos_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "chapters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "videos_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      videos_et_conseils_pour_progresser: {
        Row: {
          academic_year_id: string | null
          chapter: string | null
          created_at: string
          description: string | null
          display_order: number
          id: string
          is_published: boolean
          level: string
          media: NonNullable<Json>
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_year_id?: string | null
          chapter?: string | null
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          is_published?: boolean
          level: string
          media?: NonNullable<Json>
          title: string
          updated_at?: string
        }
        Update: {
          academic_year_id?: string | null
          chapter?: string | null
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          is_published?: boolean
          level?: string
          media?: NonNullable<Json>
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "videos_et_conseils_pour_progresser_academic_year_id_fkey"
            columns: ["academic_year_id"]
            isOneToOne: false
            referencedRelation: "academic_years"
            referencedColumns: ["id"]
          },
        ]
      }
      year_classes: {
        Row: {
          academic_year_id: string
          class_level: string
          created_at: string
          display_order: number
          id: string
        }
        ComputedFields: never
        Insert: {
          academic_year_id: string
          class_level: string
          created_at?: string
          display_order?: number
          id?: string
        }
        Update: {
          academic_year_id?: string
          class_level?: string
          created_at?: string
          display_order?: number
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "year_classes_academic_year_id_fkey"
            columns: ["academic_year_id"]
            isOneToOne: false
            referencedRelation: "academic_years"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      quiz_chapitres: {
        Row: {
          level: string | null
          reussies: number | null
          theme: string | null
          user_id: string | null
          vues: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      quiz_eleves: {
        Row: {
          dernier: string | null
          moyenne: number | null
          quiz: number | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      quiz_etat_questions: {
        Row: {
          created_at: string | null
          juste: boolean | null
          level: string | null
          question_id: string | null
          theme: string | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      quiz_notes: {
        Row: {
          created_at: string | null
          id: string | null
          justes: number | null
          level: string | null
          nombre: number | null
          repondues: number | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      quiz_questions_publiees: {
        Row: {
          a_retenir: string | null
          academic_year_id: string | null
          automatism_id: string | null
          champs: Json | null
          code: string | null
          enonce: string | null
          figure: string | null
          id: string | null
          level: string | null
          position: number | null
          solution: string | null
          theme: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "automatisms_academic_year_id_fkey"
            columns: ["academic_year_id"]
            isOneToOne: false
            referencedRelation: "academic_years"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quiz_questions_automatism_id_fkey"
            columns: ["automatism_id"]
            isOneToOne: false
            referencedRelation: "automatisms"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      admin_dashboard_stats: { Args: Record<PropertyKey, never>; Returns: Json }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      recent_news: {
        Args: { p_days?: number }
        Returns: {
          created_at: string
          id: number
          level: string
          source_table: string
          title: string
        }[]
      }
      rendre_place_inscription: { Args: { p_id: string }; Returns: undefined }
      reserver_place_inscription: {
        Args: { p_code: string }
        Returns: {
          account_type: string
          active: boolean
          classe: string
          code: string
          created_at: string
          created_by: string | null
          expires_at: string
          id: string
          jules_verne: boolean
          label: string
          max_uses: number
          uses: number
        }[]
        SetofOptions: {
          from: "*"
          to: "signup_links"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      subscribe_push: {
        Args: {
          p_auth: string
          p_endpoint: string
          p_level?: string
          p_p256dh: string
          p_user_agent?: string
        }
        Returns: undefined
      }
      unsubscribe_push: { Args: { p_endpoint: string }; Returns: undefined }
    }
    Enums: {
      app_role: "admin" | "user"
      course_level:
        | "6eme"
        | "5eme"
        | "4eme"
        | "3eme"
        | "seconde"
        | "premiere"
        | "terminale"
        | "premiere_spe"
        | "premiere_tc"
        | "premiere_stmg"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
      course_level: [
        "6eme",
        "5eme",
        "4eme",
        "3eme",
        "seconde",
        "premiere",
        "terminale",
        "premiere_spe",
        "premiere_tc",
        "premiere_stmg",
      ],
    },
  },
} as const
