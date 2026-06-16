export type UUID = string;

// Auth types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface User {
  id: UUID;
  email: string;
  name: string;
  role: string;
  is_active: boolean;
}

// Job types
export interface JobDetail {
  id?: UUID;
  section: string;
  content: string;
  sort_order: number;
}

export interface Job {
  id: UUID;
  job_id: string;
  title: string;
  company_name: string;
  location: string;
  remote: boolean;
  type: string;
  description?: string | null;
  deadline?: string | null;
  category_id?: UUID | null;
  subsidiary_id?: UUID | null;
  category_name?: string | null;
  subsidiary_key?: string | null;
  is_active: boolean;
  created_at?: string | null;
  updated_at?: string | null;
  details?: JobDetail[];
}

export interface JobFormData {
  title: string;
  job_id: string;
  company_name: string;
  location: string;
  remote: boolean;
  type: string;
  description: string;
  deadline: string;
  category_id: UUID | null;
  subsidiary_id: UUID | null;
  is_active: boolean;
  details: JobDetail[];
}

// Subsidiary types
export interface SubsidiaryStat {
  id?: UUID;
  label: string;
  value: string;
  sort_order: number;
}

export interface Subsidiary {
  id: UUID;
  key: string;
  label: string;
  name: string;
  tagline?: string | null;
  logo?: string | null;
  hero_image?: string | null;
  is_active: boolean;
  sort_order: number;
  stats?: SubsidiaryStat[];
  created_at?: string | null;
  updated_at?: string | null;
}

export interface SubsidiaryFormData {
  key: string;
  label: string;
  name: string;
  tagline: string;
  logo: string;
  hero_image: string;
  is_active: boolean;
  sort_order: number;
  stats: SubsidiaryStat[];
}

// Category types
export interface Category {
  id: UUID;
  name: string;
  is_active: boolean;
  sort_order: number;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface CategoryFormData {
  name: string;
  is_active: boolean;
  sort_order: number;
}

// Application types
export type ApplicationStatus = 'pending' | 'reviewing' | 'shortlisted' | 'rejected' | 'hired';

export interface Application {
  id: UUID;
  job_id: UUID;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string | null;
  resume_path?: string | null;
  resume_url?: string | null;
  cover_letter_path?: string | null;
  cover_letter_url?: string | null;
  cover_letter_text?: string | null;
  certificates_path?: string | null;
  certificate_paths?: string[];
  certificate_urls?: string[];
  status: ApplicationStatus;
  created_at?: string | null;
  updated_at?: string | null;
  job_title?: string | null;
  job_id_str?: string | null;
  company_name?: string | null;
}

// Dashboard types
export interface DashboardStats {
  total_jobs: number;
  active_jobs: number;
  total_applications: number;
  pending_applications: number;
  total_categories: number;
  total_subsidiaries: number;
}
