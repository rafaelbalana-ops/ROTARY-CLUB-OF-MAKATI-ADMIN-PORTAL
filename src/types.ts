export type UserRole = 'super_admin' | 'admin';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  role_display: 'Super Admin' | 'Admin';
}

export type ApplicationStatus =
  | 'pending'
  | 'reviewing'
  | 'orientation_scheduled'
  | 'approved'
  | 'rejected'
  | 'archived';

export interface InterviewSchedule {
  date: string; // YYYY-MM-DD
  time: string; // HH:mm (e.g. "14:00")
  venue: string; // e.g. "Manila Polo Club, Forbes Park, Makati" or "Zoom Meeting Link"
  meeting_link?: string;
  interviewer: string; // e.g. "Past President Juan Dela Cruz"
  notes?: string;
  scheduled_at?: string;
}

export interface AdminNote {
  id: string;
  author: string;
  text: string;
  created_at: string;
}

export interface MembershipApplication {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  profession: string;
  company?: string;
  address?: string;
  classification?: string; // Professional classification e.g. Law, Medicine, Finance, Technology
  referred_by?: string;
  motivation: string;
  resume_url?: string;
  status: ApplicationStatus;
  created_date?: string;
  updated_date?: string;
  created_by_id?: string;

  // Extended / Admin portal fields
  interview_schedule?: InterviewSchedule;
  admin_notes?: AdminNote[];
  requested_info_details?: string;
  archived?: boolean;
}

export interface ContactMessage {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  subject: string;
  message: string;
  created_date?: string;
  updated_date?: string;
}

export interface BookRequest {
  id: string;
  email: string;
  organization: string;
  requestor_name_title: string;
  address: string;
  mobile: string;
  beneficiary_school: string;
  school_level: 'Elementary' | 'High School' | 'Senior High School' | 'College';
  principal_name?: string;
  school_contact?: string;
  num_students?: number;
  num_books: number;
  created_date?: string;
  updated_date?: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  applicant_id?: string;
  applicant_name?: string;
  details: string;
  type: 'status_change' | 'interview_scheduled' | 'email_sent' | 'note_added' | 'info_requested';
}

export interface EmailLog {
  id: string;
  timestamp: string;
  recipient_email: string;
  recipient_name: string;
  template_type: 'confirmation' | 'interview_invitation' | 'request_info' | 'rejection' | 'reminder';
  subject: string;
  status: 'sent' | 'delivered' | 'failed';
  body_preview: string;
  html_content?: string;
}

export interface DashboardStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  scheduled_interviews: number;
  reviewing: number;
}
