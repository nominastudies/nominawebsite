export type AppRole = "user" | "admin";
export type SubmissionType =
  | "opinion"
  | "article"
  | "memo"
  | "policy-brief"
  | "working-paper"
  | "book-monograph";
export type SubmissionStatus = "pending" | "in_review" | "accepted" | "rejected";
export type WriterGender = "female" | "male" | "other" | "prefer_not_to_say";
export type EditorialStatus = "draft" | "published" | "archived";
export type EditorialEventStatus = EditorialStatus | "cancelled";
export type EventFormat = "online" | "in-person" | "hybrid";
export type EventTimezone = "Asia/Jakarta" | "Asia/Makassar" | "Asia/Jayapura" | "Asia/Singapore" | "UTC";
export type EditorialEventType = "discussion" | "academy" | "field-visit";
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type Profile = {
  id: string;
  email: string;
  role: AppRole;
  full_name: string | null;
  address: string | null;
  birth_place: string | null;
  birth_date: string | null;
  gender: WriterGender | null;
  professional_title: string | null;
  affiliation: string | null;
  contact_email: string | null;
  bio: string | null;
  phone: string | null;
  avatar_path: string | null;
  created_at: string;
};

type Submission = {
  id: string;
  user_id: string;
  title: string;
  type: SubmissionType;
  abstract: string;
  body: string;
  cover_image_path: string | null;
  submission_locale: "en" | "id";
  status: SubmissionStatus;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
};

type EditorialPublication = {
  id: string;
  slug: string;
  type: SubmissionType;
  theme: number;
  title_en: string;
  title_id: string;
  excerpt_en: string;
  excerpt_id: string;
  body_en: string;
  body_id: string;
  authors: string;
  published_on: string;
  published_time: string;
  cover_image_url: string | null;
  external_url: string | null;
  reading_minutes: number | null;
  featured: boolean;
  status: EditorialStatus;
  source_submission_id: string | null;
  content_title: string | null;
  content_excerpt: string | null;
  content_body: string | null;
  seo_title_en: string | null;
  seo_title_id: string | null;
  seo_description_en: string | null;
  seo_description_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

type EditorialEvent = {
  id: string;
  slug: string;
  type: EditorialEventType;
  theme: number;
  title_en: string;
  title_id: string;
  summary_en: string;
  summary_id: string;
  description_en: string;
  description_id: string;
  starts_on: string;
  starts_at: string;
  ends_on: string;
  ends_at: string;
  timezone: EventTimezone;
  format: EventFormat;
  venue_en: string;
  venue_id: string;
  address: string | null;
  speakers: string | null;
  capacity: number | null;
  registration_url: string | null;
  recording_url: string | null;
  cover_image_url: string | null;
  status: EditorialEventStatus;
  seo_title_en: string | null;
  seo_title_id: string | null;
  seo_description_en: string | null;
  seo_description_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

type EditorialRevision = {
  id: string;
  entity_type: "submission" | "publication";
  entity_id: string;
  revision_number: number;
  actor_id: string | null;
  action: "created" | "updated" | "deleted";
  changed_fields: string[];
  before_data: Json | null;
  after_data: Json | null;
  created_at: string;
};

type SubmissionPublicationPreview = {
  source_submission_id: string;
  user_id: string;
  slug: string;
  type: SubmissionType;
  title_en: string;
  title_id: string;
  content_title: string | null;
  cover_image_url: string | null;
  status: EditorialStatus;
  published_on: string;
  updated_at: string;
};

type PublicationLike = {
  publication_id: string;
  voter_id: string;
  created_at: string;
};

type PublicationView = {
  publication_id: string;
  viewer_id: string;
  viewed_at: string;
};

type EventLike = {
  event_id: string;
  voter_id: string;
  created_at: string;
};

type EventView = {
  event_id: string;
  viewer_id: string;
  viewed_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Pick<Profile, "id" | "email"> &
          Partial<Pick<Profile, "role" | "full_name" | "address" | "birth_place" | "birth_date" | "gender" | "professional_title" | "affiliation" | "contact_email" | "bio" | "phone" | "avatar_path">>;
        Update: Partial<Pick<Profile, "email" | "role" | "full_name" | "address" | "birth_place" | "birth_date" | "gender" | "professional_title" | "affiliation" | "contact_email" | "bio" | "phone" | "avatar_path">>;
        Relationships: [];
      };
      submissions: {
        Row: Submission;
        Insert: Pick<Submission, "user_id" | "title" | "type" | "abstract" | "body"> &
          Partial<Pick<Submission, "cover_image_path" | "submission_locale" | "status" | "admin_notes">>;
        Update: Partial<Pick<Submission, "title" | "type" | "abstract" | "body" | "cover_image_path" | "submission_locale" | "status" | "admin_notes">>;
        Relationships: [];
      };
      editorial_publications: {
        Row: EditorialPublication;
        Insert: Omit<EditorialPublication, "id" | "created_at" | "updated_at" | "content_title" | "content_excerpt" | "content_body"> &
          Partial<Pick<EditorialPublication, "id" | "created_at" | "updated_at" | "content_title" | "content_excerpt" | "content_body">>;
        Update: Partial<Omit<EditorialPublication, "id" | "created_at" | "updated_at">>;
        Relationships: [];
      };
      editorial_revisions: {
        Row: EditorialRevision;
        Insert: Omit<EditorialRevision, "id" | "created_at"> &
          Partial<Pick<EditorialRevision, "id" | "created_at">>;
        Update: Partial<Omit<EditorialRevision, "id" | "created_at">>;
        Relationships: [];
      };
      submission_publication_previews: {
        Row: SubmissionPublicationPreview;
        Insert: never;
        Update: never;
        Relationships: [];
      };
      editorial_events: {
        Row: EditorialEvent;
        Insert: Omit<EditorialEvent, "id" | "created_at" | "updated_at"> &
          Partial<Pick<EditorialEvent, "id" | "created_at" | "updated_at">>;
        Update: Partial<Omit<EditorialEvent, "id" | "created_at" | "updated_at">>;
        Relationships: [];
      };
      publication_likes: {
        Row: PublicationLike;
        Insert: Pick<PublicationLike, "publication_id" | "voter_id"> &
          Partial<Pick<PublicationLike, "created_at">>;
        Update: Partial<Pick<PublicationLike, "created_at">>;
        Relationships: [];
      };
      publication_views: {
        Row: PublicationView;
        Insert: Pick<PublicationView, "publication_id" | "viewer_id"> &
          Partial<Pick<PublicationView, "viewed_at">>;
        Update: Partial<Pick<PublicationView, "viewed_at">>;
        Relationships: [];
      };
      event_likes: {
        Row: EventLike;
        Insert: Pick<EventLike, "event_id" | "voter_id"> &
          Partial<Pick<EventLike, "created_at">>;
        Update: Partial<Pick<EventLike, "created_at">>;
        Relationships: [];
      };
      event_views: {
        Row: EventView;
        Insert: Pick<EventView, "event_id" | "viewer_id"> &
          Partial<Pick<EventView, "viewed_at">>;
        Update: Partial<Pick<EventView, "viewed_at">>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      get_editorial_author: {
        Args: { p_slug: string };
        Returns: Array<{
          full_name: string | null;
          professional_title: string | null;
          affiliation: string | null;
          bio: string | null;
          avatar_path: string | null;
        }>;
      };
      get_publication_like_state: {
        Args: { p_slug: string; p_voter_id: string };
        Returns: Array<{ like_count: number; liked: boolean }>;
      };
      toggle_publication_like: {
        Args: { p_slug: string; p_voter_id: string };
        Returns: Array<{ like_count: number; liked: boolean }>;
      };
      register_publication_view: {
        Args: { p_slug: string; p_viewer_id: string };
        Returns: Array<{ view_count: number }>;
      };
      get_event_like_state: {
        Args: { p_slug: string; p_voter_id: string };
        Returns: Array<{ like_count: number; liked: boolean }>;
      };
      toggle_event_like: {
        Args: { p_slug: string; p_voter_id: string };
        Returns: Array<{ like_count: number; liked: boolean }>;
      };
      register_event_view: {
        Args: { p_slug: string; p_viewer_id: string };
        Returns: Array<{ view_count: number }>;
      };
    };
    Enums: {
      app_role: AppRole;
      submission_type: SubmissionType;
      submission_status: SubmissionStatus;
      editorial_status: EditorialStatus;
      editorial_event_status: EditorialEventStatus;
      event_format: EventFormat;
      event_timezone: EventTimezone;
      event_category: EditorialEventType;
    };
    CompositeTypes: Record<string, never>;
  };
};
