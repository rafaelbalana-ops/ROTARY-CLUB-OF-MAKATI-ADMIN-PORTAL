import {
  MembershipApplication,
  ContactMessage,
  BookRequest,
  ActivityLog,
  EmailLog,
  InterviewSchedule,
  AdminNote,
} from '../types';

// Mock auth object for compatibility with legacy references
export const base44 = {
  auth: {
    me: async () => null,
  },
};

const ACTIVITY_LOGS_KEY = 'rc_makati_activity_logs';
const EMAIL_LOGS_KEY = 'rc_makati_email_logs';
const DELETED_APPS_KEY = 'rc_makati_deleted_app_ids';

const inMemoryDeletedAppIds = new Set<string>();

export function getDeletedAppIds(): Set<string> {
  const ids = new Set<string>(inMemoryDeletedAppIds);
  if (typeof window !== 'undefined') {
    try {
      const stored = localStorage.getItem(DELETED_APPS_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          parsed.forEach((id) => ids.add(id));
        }
      }
    } catch (e) {
      // ignore
    }
  }
  return ids;
}

export function recordDeletedAppId(id: string) {
  inMemoryDeletedAppIds.add(id);
  if (typeof window !== 'undefined') {
    try {
      const existing = getDeletedAppIds();
      existing.add(id);
      localStorage.setItem(DELETED_APPS_KEY, JSON.stringify(Array.from(existing)));
    } catch (e) {
      // ignore
    }
  }
}

/**
 * Universal safe fetch utility for frontend API requests.
 * Prevents "Unexpected token '<'" / "Unexpected token 'T'" JSON parse crashes
 * when receiving HTML error responses or proxy redirects.
 */
async function safeApiFetch<T = any>(
  url: string,
  options?: RequestInit
): Promise<{ success: boolean; data?: T; error?: string; status: number }> {
  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        'Accept': 'application/json',
        ...(options?.headers || {}),
      },
    });

    const contentType = res.headers.get('content-type') || '';
    let parsedJson: any = null;

    if (contentType.includes('application/json')) {
      try {
        parsedJson = await res.json();
      } catch (jsonErr: any) {
        console.error(`Failed to parse JSON response from ${url}:`, jsonErr);
        return {
          success: false,
          error: 'Invalid JSON received from server',
          status: res.status,
        };
      }
    } else {
      const textResponse = await res.text();
      console.warn(`Non-JSON response from ${url} (HTTP ${res.status}):`, textResponse.substring(0, 200));
      return {
        success: false,
        error: `Server returned non-JSON response (HTTP ${res.status}).`,
        status: res.status,
      };
    }

    if (!res.ok) {
      return {
        success: false,
        data: parsedJson,
        error: parsedJson?.error || parsedJson?.message || `Request failed with status ${res.status}`,
        status: res.status,
      };
    }

    return {
      success: true,
      data: parsedJson,
      status: res.status,
    };
  } catch (netErr: any) {
    console.error(`Network error requesting ${url}:`, netErr);
    return {
      success: false,
      error: netErr.message || 'Network error connecting to server API',
      status: 0,
    };
  }
}

/**
 * Fetch all membership applications from the backend (which reads the real Base44 database)
 */
export async function fetchMembershipApplications(): Promise<MembershipApplication[]> {
  const deletedIds = getDeletedAppIds();
  const res = await safeApiFetch<MembershipApplication[]>('/api/applications');

  if (res.success && res.data) {
    const records = Array.isArray(res.data) ? res.data : (res.data as any).records || (res.data as any).data || [];
    return records.filter((app: MembershipApplication) => !deletedIds.has(app.id));
  }

  console.warn('[Client] /api/applications returned error:', res.error);
  return [];
}

/**
 * Fetch a single membership application by ID
 */
export async function getMembershipApplication(id: string): Promise<MembershipApplication | null> {
  const res = await safeApiFetch<MembershipApplication>(`/api/applications/${encodeURIComponent(id)}`);
  if (res.success && res.data) {
    return res.data;
  }
  return null;
}

/**
 * Update application status directly in Base44 database via backend API
 */
export async function updateApplicationStatus(id: string, status: MembershipApplication['status']) {
  const res = await safeApiFetch<any>(`/api/applications/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });

  if (res.success && res.data) {
    return {
      success: true,
      application: res.data.application || res.data,
      emailSent: res.data.emailSent,
      emailError: res.data.emailError,
      redirectedTo: res.data.redirectedTo,
    };
  }

  return {
    success: false,
    error: res.error || 'Failed to update application status in Base44',
  };
}

/**
 * Direct Approve & Admit Candidate
 */
export async function approveApplication(id: string) {
  const res = await safeApiFetch<any>(`/api/applications/${encodeURIComponent(id)}/approve`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });

  if (res.success && res.data) {
    return {
      success: true,
      application: res.data.application,
      emailSent: res.data.emailSent,
      emailError: res.data.emailError,
      redirectedTo: res.data.redirectedTo,
    };
  }

  return {
    success: false,
    error: res.error || 'Failed to approve application in Base44',
  };
}

/**
 * Direct Reject Candidate
 */
export async function rejectApplication(id: string) {
  const res = await safeApiFetch<any>(`/api/applications/${encodeURIComponent(id)}/reject`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });

  if (res.success && res.data) {
    return {
      success: true,
      application: res.data.application,
      emailSent: res.data.emailSent,
      emailError: res.data.emailError,
      redirectedTo: res.data.redirectedTo,
    };
  }

  return {
    success: false,
    error: res.error || 'Failed to reject application in Base44',
  };
}

/**
 * Schedule interview in Base44 database and dispatch interview invitation email
 */
export async function scheduleInterview(id: string, schedule: InterviewSchedule) {
  const res = await safeApiFetch<any>(`/api/applications/${encodeURIComponent(id)}/schedule`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(schedule),
  });

  if (res.success && res.data) {
    return {
      success: true,
      application: res.data.application,
      emailSent: res.data.emailSent,
      emailError: res.data.emailError,
      redirectedTo: res.data.redirectedTo,
    };
  }

  return {
    success: false,
    error: res.error || 'Failed to schedule interview in Base44',
  };
}

/**
 * Request additional documents/information from applicant
 */
export async function requestAdditionalInfo(id: string, requestDetails: string) {
  const res = await safeApiFetch<any>(`/api/applications/${encodeURIComponent(id)}/request-info`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ requestDetails }),
  });

  if (res.success && res.data) {
    return {
      success: true,
      application: res.data.application,
      emailSent: res.data.emailSent,
      emailError: res.data.emailError,
      redirectedTo: res.data.redirectedTo,
    };
  }

  return {
    success: false,
    error: res.error || 'Failed to send information request',
  };
}

/**
 * Delete application record from Base44 database
 */
export async function deleteCandidateApplication(id: string) {
  recordDeletedAppId(id);
  const res = await safeApiFetch<any>(`/api/applications/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });

  if (res.success) {
    return { success: true };
  }

  return {
    success: false,
    error: res.error || 'Failed to delete application',
  };
}

/**
 * Add internal admin note to application in Base44
 */
export async function addAdminNote(
  id: string,
  text: string,
  author: string = 'Rafael Balaña (Membership Chair)'
) {
  const res = await safeApiFetch<any>(`/api/applications/${encodeURIComponent(id)}/notes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, author }),
  });

  if (res.success && res.data) {
    return {
      success: true,
      application: res.data.application,
      note: res.data.note,
    };
  }

  return {
    success: false,
    error: res.error || 'Failed to save admin note',
  };
}

/**
 * Dispatch 24-hour reminder email to applicant
 */
export async function sendInterviewReminder(id: string) {
  const res = await safeApiFetch<any>(`/api/applications/${encodeURIComponent(id)}/reminder`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });

  if (res.success && res.data) {
    return {
      success: true,
      message: res.data.message || 'Reminder sent successfully',
    };
  }

  return {
    success: false,
    error: res.error || 'Failed to dispatch reminder email',
  };
}

/**
 * Test email dispatch via Resend
 */
export async function sendTestEmail(recipientEmail: string, templateType: string) {
  const res = await safeApiFetch<any>('/api/test-email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      recipient_email: recipientEmail,
      template_type: templateType,
    }),
  });

  if (res.success && res.data) {
    return {
      success: res.data.success,
      error: res.data.error,
      redirectedTo: res.data.redirectedTo,
    };
  }

  return {
    success: false,
    error: res.error || 'Failed to dispatch test email',
  };
}

/**
 * Fetch Contact Messages from Base44
 */
export async function fetchContactMessages(): Promise<ContactMessage[]> {
  const res = await safeApiFetch<ContactMessage[]>('/api/contact-messages');
  if (res.success && res.data) {
    return Array.isArray(res.data) ? res.data : (res.data as any).records || [];
  }
  return [];
}

/**
 * Fetch Book Requests from Base44
 */
export async function fetchBookRequests(): Promise<BookRequest[]> {
  const res = await safeApiFetch<BookRequest[]>('/api/book-requests');
  if (res.success && res.data) {
    return Array.isArray(res.data) ? res.data : (res.data as any).records || [];
  }
  return [];
}

/**
 * Fetch Activity Logs
 */
export async function fetchActivityLogs(): Promise<ActivityLog[]> {
  const res = await safeApiFetch<ActivityLog[]>('/api/activity-logs');
  if (res.success && res.data && Array.isArray(res.data) && res.data.length > 0) {
    return res.data;
  }
  try {
    const stored = localStorage.getItem(ACTIVITY_LOGS_KEY);
    if (stored) return JSON.parse(stored);
  } catch (e) {
    // ignore
  }
  return [];
}

/**
 * Fetch Email Logs
 */
export async function fetchEmailLogs(): Promise<EmailLog[]> {
  const res = await safeApiFetch<EmailLog[]>('/api/email-logs');
  if (res.success && res.data && Array.isArray(res.data) && res.data.length > 0) {
    return res.data;
  }
  try {
    const stored = localStorage.getItem(EMAIL_LOGS_KEY);
    if (stored) return JSON.parse(stored);
  } catch (e) {
    // ignore
  }
  return [];
}

/**
 * Add Activity Log
 */
export function addActivityLog(
  actor: string,
  action: string,
  details: string,
  type: ActivityLog['type'],
  applicant_id?: string,
  applicant_name?: string
): ActivityLog {
  const log: ActivityLog = {
    id: `act-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    timestamp: new Date().toISOString(),
    actor,
    action,
    details,
    type,
    applicant_id,
    applicant_name,
  };

  try {
    const existing = localStorage.getItem(ACTIVITY_LOGS_KEY);
    const logs: ActivityLog[] = existing ? JSON.parse(existing) : [];
    logs.unshift(log);
    localStorage.setItem(ACTIVITY_LOGS_KEY, JSON.stringify(logs.slice(0, 100)));
  } catch (err) {
    console.warn('Could not save activity log to localStorage', err);
  }

  return log;
}
