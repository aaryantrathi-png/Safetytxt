export type LanguageCode = 'en' | 'ko' | 'pt' | 'es';

export type CourseFilterType = 'all' | 'in-progress' | 'passed' | 'failed';

export type CatalogSortOption = 'title' | 'newest';

export interface Role {
  id: number;
  name: string;
  guard_name?: string;
}

export interface UserProfile {
  id: number;
  name: string;
  email: string;
  profile_photo_url?: string | null;
  username?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  nickname?: string | null;
  phone?: string | null;
  address?: string | null;
  bio?: string | null;
  website?: string | null;
  membership_level_id?: number | null;
  membership_expires_at?: string | null;
  membership_level?: {
    id: number;
    name: string;
    slug?: string;
    price?: string | number;
    billing_cycle?: string;
  } | null;
  two_factor_enabled?: boolean;
  roles?: Role[];
  created_at?: string;
  updated_at?: string;
}

export interface TwoFactorStatus {
  enabled: boolean;
  recovery_codes_left: number;
}

export interface TwoFactorSetup {
  secret: string;
  qr: string;
}

export interface Instructor {
  id: number;
  name: string;
  avatar?: string;
  description?: string;
}

export interface PublicCurriculumItem {
  type: 'lesson' | 'quiz';
  id: number;
  title: string;
  order: number;
  questions_count: number | null;
}

export interface PublicCourse {
  id: number;
  title: string;
  slug: string;
  description?: string | null;
  status?: string;
  visibility?: string;
  level?: string;
  featured_image?: string | null;
  duration_value?: number | null;
  duration_unit?: string | null;
  instructor?: Instructor | null;
  category?: string | null;
  membership_level_id?: number | null;
  membership_level?: { id: number; name: string; price?: string | number | null } | null;
  lessons_count?: number;
  quizzes_count?: number;
  students_count?: number;
  curriculum?: PublicCurriculumItem[];
}

export interface CertificateSummary {
  id: number;
  certificate_number: string;
  issued_at?: string;
  course?: {
    id: number;
    title: string;
  };
  download_url?: string;
}

export interface Enrollment {
  id: number;
  status: 'active' | 'completed' | 'dropped';
  progress: number;
  course: {
    id: number;
    title: string;
    slug: string;
    description?: string | null;
    featured_image?: string | null;
    duration_value?: number | null;
    duration_unit?: string | null;
  };
  certificate: CertificateSummary | null;
  created_at: string;
}

export interface LearnLessonItem {
  id: number;
  title: string;
  completed: boolean;
  locked_until: string | null;
}

export interface LearnQuizItem {
  id: number;
  title: string;
  questions_count: number;
  passing_grade: number;
  best_score: number | null;
  passed: boolean;
}

export interface LearnCurriculumResponse {
  course: {
    id: number;
    title: string;
    slug: string;
  };
  status: 'active' | 'completed' | 'dropped';
  progress: number;
  certificate: CertificateSummary | null;
  lessons: LearnLessonItem[];
  quizzes: LearnQuizItem[];
}

export interface LessonDetail {
  id: number;
  title: string;
  content: string;
  video_url: string | null;
  attachment: string | null;
  attachment_name: string | null;
}

export interface QuizAnswerOption {
  id: number;
  text: string;
}

export interface QuizQuestion {
  id: number;
  type: 'single_choice' | 'multi_choice' | 'true_false';
  title: string;
  points: number;
  order: number;
  answers: QuizAnswerOption[];
}

export interface QuizAttempt {
  id: number;
  quiz_id: number;
  user_id: number;
  status: 'in_progress' | 'completed';
  score: number | null;
  total_points: number | string;
  earned_points: number | null;
  passed: boolean | null;
  started_at: string;
  completed_at: string | null;
  answers?: Array<{
    question_id: number;
    selected_answer_ids: number[];
    is_correct: boolean;
  }>;
}

export interface MembershipLevel {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  price: number;
  billing_cycle: string;
  allow_signups: boolean;
  order: number;
}

export interface Order {
  id: number;
  order_code: string;
  amount: number;
  currency: string;
  status: string;
  gateway?: string | null;
  membership_level?: {
    id: number;
    name: string;
  } | null;
  created_at: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  url: string | null;
  read: boolean;
  created_at: string;
}

export interface NotificationsResponse {
  unread: number;
  data: NotificationItem[];
}

export interface AssistantMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface BlogPost {
  id: number;
  title: string;
  slug: string;
  excerpt?: string | null;
  content?: string | null;
  featured_image?: string | null;
  author?: { id: number; name: string } | null;
  published_at: string;
}

export interface LaravelPaginatedResponse<T> {
  data: T[];
  current_page?: number;
  last_page?: number;
  total?: number;
  meta?: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

export interface ContextMenuItem {
  id: string;
  label: string;
  icon?: string;
  destructive?: boolean;
  disabled?: boolean;
  onPress: () => void;
}
