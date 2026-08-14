import { createClient } from '@base44/sdk';
import {
  MembershipApplication,
  ContactMessage,
  BookRequest,
  ActivityLog,
  EmailLog,
  InterviewSchedule,
  AdminNote,
} from '../types';
import {
  generateConfirmationEmail,
  generateInterviewInvitationEmail,
  generateRequestInfoEmail,
  generateRejectionEmail,
  generateInterviewReminderEmail,
  generateApprovalEmail,
} from './emailTemplates';
import { sendEmail } from './emailService';

// Disable Base44 SDK background analytics to prevent unauthenticated 401 errors
if (typeof window !== 'undefined' && (window as any).base44SharedInstances?.['analytics']?.instance) {
  const analyticsInstance = (window as any).base44SharedInstances['analytics'].instance;
  analyticsInstance.config.enabled = false;
  analyticsInstance.wasInitializationTracked = true;
  analyticsInstance.sessionContext = { user_id: null, session_id: 'anonymous' };
}

// Initialize the Base44 SDK Client
const BASE_URL = 'https://rotary-club-of-makati-membership-po-0fe14bb8.base44.app/api';
const API_KEY = '288afa842f464234b92e6aa0b803e70b';

export const base44 = createClient({
  appId: '6a72d8f1f6ea4b690fe14bb8',
  serverUrl: 'https://rotary-club-of-makati-membership-po-0fe14bb8.base44.app',
  token: API_KEY,
  headers: {
    api_key: API_KEY,
  },
});

base44.auth.me = async () => null as any;

const getHeaders = () => ({
  'Content-Type': 'application/json',
  api_key: API_KEY,
});

export const SEED_APPLICATIONS: Partial<MembershipApplication>[] = [
  {
    first_name: 'Atty. Maria Victoria',
    last_name: 'Zobel-Reyes',
    email: 'm.zobelreyes@makatizobellaw.com',
    phone: '+63 917 882 1984',
    profession: 'Senior Managing Partner',
    company: 'Zobel & Reyes Legal Advocates',
    address: 'Ayala Tower One, Ayala Triangle, Makati City',
    classification: 'Corporate Law',
    referred_by: 'Past President Fernando Ayala',
    motivation:
      'Having practiced corporate law in Makati for over 18 years, I wish to channel my experience into Rotary’s community legal literacy and youth mentorship projects.',
    resume_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=500&q=80',
    status: 'pending',
  },
  {
    first_name: 'Dr. Alejandro',
    last_name: 'Gomez-Tan',
    email: 'dr.tan@makatimed.ph',
    phone: '+63 918 554 2201',
    profession: 'Chief of Cardiology',
    company: 'Makati Medical Center',
    address: 'Amorsolo St., Legaspi Village, Makati City',
    classification: 'Medicine - Cardiology',
    referred_by: 'Rotarian Dr. Luis Santos',
    motivation:
      'Interested in spearheading the Rotary Club of Makati annual medical and surgical missions across underserved barangays in Metro Manila.',
    resume_url: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=500&q=80',
    status: 'orientation_scheduled',
    interview_schedule: {
      date: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
      time: '15:30',
      venue: 'The Peninsula Manila - Rigodon Ballroom Executive Lounge',
      interviewer: 'Presidential Nominee Juan Dela Cruz',
      notes: 'Please bring original PRC ID and medical mission project proposal outline.',
    },
  },
  {
    first_name: 'Gabriel',
    last_name: 'Sison',
    email: 'gabriel.sison@fintechph.io',
    phone: '+63 920 331 8890',
    profession: 'Chief Executive Officer',
    company: 'Apex Fintech Solutions Inc.',
    address: 'Perea St., Paseo de Roxas, Makati City',
    classification: 'Technology & Financial Systems',
    referred_by: 'Director Carlos Locsin',
    motivation:
      'Eager to support digital scholarship grants and micro-enterprise loans for small business owners in Makati.',
    resume_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=500&q=80',
    status: 'approved',
  },
  {
    first_name: 'Clarissa',
    last_name: 'Villanueva-Sy',
    email: 'clarissa.sy@heritagehotels.ph',
    phone: '+63 917 520 4412',
    profession: 'Vice President of Sustainability',
    company: 'Heritage Hospitality Group',
    address: 'Valero St., Salcedo Village, Makati City',
    classification: 'Hospitality & Environmental Management',
    referred_by: 'Rotarian Sofia Cojuangco',
    motivation:
      'Desire to collaborate on coastal cleanup, tree planting, and zero-waste initiatives led by Rotary District 3830.',
    resume_url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=500&q=80',
    status: 'reviewing',
  },
  {
    first_name: 'Atty. Benjamin',
    last_name: 'Mercado',
    email: 'b.mercado@mercadotrade.com',
    phone: '+63 908 776 5432',
    profession: 'Export & International Logistics Director',
    company: 'Mercado Global Logistics',
    address: 'Chino Roces Ave., Makati City',
    classification: 'Logistics & Trade',
    referred_by: 'Past District Governor Roberto Sy',
    motivation:
      'Looking to lend logistics infrastructure for Rotary disaster relief distribution programs.',
    resume_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=500&q=80',
    status: 'rejected',
  },
];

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

const INITIAL_ACTIVITY_LOGS: ActivityLog[] = [
  {
    id: 'act-init-1',
    timestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
    actor: 'System Admin',
    action: 'Base44 Database Synchronization Initialized',
    details: 'Connected to Base44 REST Endpoint (appId: 6a72d8f1f6ea4b690fe14bb8)',
    type: 'status_change',
  },
];

export async function fetchActivityLogs(): Promise<ActivityLog[]> {
  try {
    const stored = localStorage.getItem(ACTIVITY_LOGS_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    // ignore
  }
  return INITIAL_ACTIVITY_LOGS;
}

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
    const logs: ActivityLog[] = existing ? JSON.parse(existing) : [...INITIAL_ACTIVITY_LOGS];
    logs.unshift(log);
    localStorage.setItem(ACTIVITY_LOGS_KEY, JSON.stringify(logs.slice(0, 100)));
  } catch (err) {
    console.warn('Could not save activity log to localStorage', err);
  }

  return log;
}

export async function fetchEmailLogs(): Promise<EmailLog[]> {
  try {
    const stored = localStorage.getItem(EMAIL_LOGS_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    // ignore
  }
  return [];
}

export async function recordEmailDispatch(
  recipientEmail: string,
  recipientName: string,
  templateType: EmailLog['template_type'],
  subject: string,
  htmlContent: string
): Promise<{ success: boolean; error?: string; messageId?: string; redirectedTo?: string }> {
  const result = await sendEmail({
    to: recipientEmail,
    recipientName,
    subject,
    html: htmlContent,
  });

  const emailLog: EmailLog = {
    id: `email-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    timestamp: new Date().toISOString(),
    recipient_email: recipientEmail,
    recipient_name: recipientName,
    template_type: templateType,
    subject,
    status: result.success ? 'delivered' : 'failed',
    body_preview: subject,
    html_content: htmlContent,
  };

  try {
    const existing = localStorage.getItem(EMAIL_LOGS_KEY);
    const logs: EmailLog[] = existing ? JSON.parse(existing) : [];
    logs.unshift(emailLog);
    localStorage.setItem(EMAIL_LOGS_KEY, JSON.stringify(logs.slice(0, 100)));
  } catch (err) {
    console.warn('Could not save email log to localStorage', err);
  }

  addActivityLog(
    'Email Automation Dispatcher',
    `Dispatched ${templateType.toUpperCase()} Email`,
    `Email "${subject}" dispatched to ${recipientName} (${recipientEmail}) - Status: ${result.success ? 'SUCCESS' : 'FAILED'}`,
    'email_sent'
  );

  return {
    success: result.success,
    error: result.error,
    messageId: result.messageId,
    redirectedTo: result.redirectedTo,
  };
}

export async function seedInitialApplications(): Promise<MembershipApplication[]> {
  console.log('Base44 database is currently empty. Seeding initial records via Base44 SDK...');
  const createdApps: MembershipApplication[] = [];
  for (const item of SEED_APPLICATIONS) {
    const created = await createMembershipApplication(item);
    if (created) {
      createdApps.push(created);
      const emailData = generateConfirmationEmail(created);
      await recordEmailDispatch(
        created.email,
        `${created.first_name} ${created.last_name}`,
        'confirmation',
        emailData.subject,
        emailData.html
      );
    }
  }
  return createdApps;
}

export async function fetchMembershipApplications(): Promise<MembershipApplication[]> {
  const deletedIds = getDeletedAppIds();

  if (typeof window !== 'undefined') {
    try {
      const res = await fetch('/api/applications');
      if (res.ok) {
        const apps: MembershipApplication[] = await res.json();
        return apps.filter((app) => !deletedIds.has(app.id));
      }
    } catch (e) {
      console.error('Error fetching /api/applications:', e);
    }
  }

  try {
    const res = await fetch(`${BASE_URL}/entities/MembershipApplication?sort_by=-created_date`, {
      headers: getHeaders(),
    });
    if (!res.ok) {
      console.warn(`Base44 API response error: ${res.status}`);
      return [];
    }
    const data = await res.json();
    let apps: MembershipApplication[] = Array.isArray(data) ? data : data.records || data.data || [];

    // Filter out deleted applications
    apps = apps.filter((app) => !deletedIds.has(app.id));

    if ((!apps || apps.length === 0) && deletedIds.size === 0) {
      apps = await seedInitialApplications();
    }
    return apps;
  } catch (err) {
    console.error('Error fetching membership applications from Base44:', err);
    return [];
  }
}

export async function getMembershipApplication(id: string): Promise<MembershipApplication | null> {
  try {
    const res = await fetch(`${BASE_URL}/entities/MembershipApplication/${id}`, {
      headers: getHeaders(),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    console.error(`Error fetching application ${id}:`, err);
    return null;
  }
}

export async function createMembershipApplication(
  payload: Partial<MembershipApplication>
): Promise<MembershipApplication | null> {
  try {
    const res = await fetch(`${BASE_URL}/entities/MembershipApplication`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const errText = await res.text();
      console.error('Base44 create failed:', errText);
      return null;
    }
    return await res.json();
  } catch (err) {
    console.error('Error creating membership application:', err);
    return null;
  }
}

export async function updateMembershipApplication(
  id: string,
  payload: Partial<MembershipApplication>
): Promise<MembershipApplication | null> {
  try {
    const res = await fetch(`${BASE_URL}/entities/MembershipApplication/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const errText = await res.text();
      console.error(`Base44 update failed for ${id}:`, errText);
      return null;
    }
    return await res.json();
  } catch (err) {
    console.error(`Error updating application ${id}:`, err);
    return null;
  }
}

export async function deleteMembershipApplication(id: string): Promise<boolean> {
  recordDeletedAppId(id);
  try {
    await fetch(`${BASE_URL}/entities/MembershipApplication/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    return true;
  } catch (err) {
    console.error(`Error deleting application ${id}:`, err);
    return true;
  }
}

export async function fetchContactMessages(): Promise<ContactMessage[]> {
  try {
    const res = await fetch(`${BASE_URL}/entities/ContactMessage?sort_by=-created_date`, {
      headers: getHeaders(),
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : data.records || data.data || [];
  } catch (err) {
    console.error('Error fetching contact messages from Base44:', err);
    return [];
  }
}

export async function fetchBookRequests(): Promise<BookRequest[]> {
  try {
    const res = await fetch(`${BASE_URL}/entities/BookRequest?sort_by=-created_date`, {
      headers: getHeaders(),
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : data.records || data.data || [];
  } catch (err) {
    console.error('Error fetching book requests from Base44:', err);
    return [];
  }
}

// Action Handlers (Delegating to Express Server API for safe server-side Resend email dispatches)

export async function updateApplicationStatus(id: string, status: MembershipApplication['status']) {
  if (typeof window !== 'undefined') {
    try {
      const res = await fetch(`/api/applications/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) return { success: false, error: data.error || 'Failed to update record' };
      return {
        success: true,
        application: data.application || data,
        emailSent: data.emailSent,
        emailError: data.emailError,
        redirectedTo: data.redirectedTo,
      };
    } catch (e: any) {
      return { success: false, error: e.message || 'Server error' };
    }
  }

  const currentApp = await getMembershipApplication(id);
  if (!currentApp) {
    return { success: false, error: 'Applicant record not found in Base44' };
  }

  const updated = await updateMembershipApplication(id, { status });
  if (!updated) {
    return { success: false, error: 'Failed to update record in Base44' };
  }

  let emailResult: { success: boolean; error?: string; redirectedTo?: string } | null = null;

  if (status !== currentApp.status) {
    const applicantName = `${updated.first_name} ${updated.last_name}`;
    const recipientEmail = updated.email;

    if (status === 'approved') {
      const appEmail = generateApprovalEmail(updated);
      emailResult = await recordEmailDispatch(
        recipientEmail,
        applicantName,
        'confirmation',
        appEmail.subject,
        appEmail.html
      );
    } else if (status === 'rejected') {
      const rejEmail = generateRejectionEmail(updated);
      emailResult = await recordEmailDispatch(
        recipientEmail,
        applicantName,
        'rejection',
        rejEmail.subject,
        rejEmail.html
      );
    }

    addActivityLog(
      'Admin Portal',
      `Status Changed to ${status.toUpperCase()}`,
      `Updated status for ${applicantName} from ${currentApp.status} to ${status}`,
      'status_change',
      updated.id,
      applicantName
    );
  }

  return {
    success: true,
    application: updated,
    emailSent: emailResult ? emailResult.success : true,
    emailError: emailResult?.error,
    redirectedTo: emailResult?.redirectedTo,
  };
}

export async function scheduleInterview(id: string, schedule: InterviewSchedule) {
  if (typeof window !== 'undefined') {
    try {
      const res = await fetch(`/api/applications/${id}/schedule`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(schedule),
      });
      const data = await res.json();
      if (!res.ok) return { success: false, error: data.error || 'Failed to schedule interview' };
      return {
        success: true,
        application: data.application,
        emailSent: data.emailSent,
        emailError: data.emailError,
        redirectedTo: data.redirectedTo,
      };
    } catch (e: any) {
      return { success: false, error: e.message || 'Server error' };
    }
  }

  const currentApp = await getMembershipApplication(id);
  if (!currentApp) {
    return { success: false, error: 'Applicant record not found in Base44' };
  }

  const interviewSchedule: InterviewSchedule = {
    ...schedule,
    scheduled_at: new Date().toISOString(),
  };

  const updatePayload: Partial<MembershipApplication> = {
    status: 'orientation_scheduled',
    interview_schedule: interviewSchedule,
  };

  const updated = await updateMembershipApplication(id, updatePayload);
  if (!updated) {
    return { success: false, error: 'Failed to update Base44 database' };
  }

  const applicantName = `${updated.first_name} ${updated.last_name}`;
  const recipientEmail = updated.email;

  const invEmail = generateInterviewInvitationEmail(updated, interviewSchedule);
  const emailResult = await recordEmailDispatch(
    recipientEmail,
    applicantName,
    'interview_invitation',
    invEmail.subject,
    invEmail.html
  );

  addActivityLog(
    'Admin Portal',
    'Scheduled Interview & Orientation',
    `Scheduled interview for ${applicantName} on ${schedule.date} at ${schedule.time} (${schedule.venue}) with ${schedule.interviewer}`,
    'interview_scheduled',
    id,
    applicantName
  );

  return {
    success: true,
    application: updated,
    emailSent: emailResult.success,
    emailError: emailResult.error,
    redirectedTo: emailResult.redirectedTo,
  };
}

export async function requestAdditionalInfo(id: string, requestDetails: string) {
  if (typeof window !== 'undefined') {
    try {
      const res = await fetch(`/api/applications/${id}/request-info`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestDetails }),
      });
      const data = await res.json();
      if (!res.ok) return { success: false, error: data.error || 'Failed to request info' };
      return {
        success: true,
        application: data.application,
        emailSent: data.emailSent,
        emailError: data.emailError,
        redirectedTo: data.redirectedTo,
      };
    } catch (e: any) {
      return { success: false, error: e.message || 'Server error' };
    }
  }

  const currentApp = await getMembershipApplication(id);
  if (!currentApp) {
    return { success: false, error: 'Applicant record not found in Base44' };
  }

  const updatePayload: Partial<MembershipApplication> = {
    status: 'reviewing',
    requested_info_details: requestDetails,
  };

  const updated = await updateMembershipApplication(id, updatePayload);
  if (!updated) {
    return { success: false, error: 'Failed to update Base44 database' };
  }

  const applicantName = `${updated.first_name} ${updated.last_name}`;
  const recipientEmail = updated.email;

  const infoEmail = generateRequestInfoEmail(updated, requestDetails);
  const emailResult = await recordEmailDispatch(
    recipientEmail,
    applicantName,
    'request_info',
    infoEmail.subject,
    infoEmail.html
  );

  addActivityLog(
    'Admin Portal',
    'Requested Additional Information',
    `Sent document/information request to ${applicantName}: "${requestDetails}"`,
    'info_requested',
    id,
    applicantName
  );

  return {
    success: true,
    application: updated,
    emailSent: emailResult.success,
    emailError: emailResult.error,
    redirectedTo: emailResult.redirectedTo,
  };
}

export async function deleteCandidateApplication(id: string) {
  recordDeletedAppId(id);
  if (typeof window !== 'undefined') {
    try {
      const res = await fetch(`/api/applications/${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) return { success: false, error: data.error || 'Failed to delete application' };
      return { success: true };
    } catch (e: any) {
      return { success: false, error: e.message || 'Server error' };
    }
  }

  const currentApp = await getMembershipApplication(id);
  if (!currentApp) {
    return { success: false, error: 'Applicant record not found in Base44' };
  }

  const applicantName = `${currentApp.first_name} ${currentApp.last_name}`;
  const success = await deleteMembershipApplication(id);
  if (!success) {
    return { success: false, error: 'Failed to delete record in Base44' };
  }

  await addActivityLog(
    'Admin Portal',
    'Application Deleted',
    `Permanently removed candidate application for ${applicantName}`,
    'status_change',
    id,
    applicantName
  );

  return { success: true };
}

export async function addAdminNote(id: string, text: string, author: string = 'Rafael Balaña (Membership Chair)') {
  if (typeof window !== 'undefined') {
    try {
      const res = await fetch(`/api/applications/${id}/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, author }),
      });
      const data = await res.json();
      if (!res.ok) return { success: false, error: data.error || 'Failed to save note' };
      return { success: true, application: data.application, note: data.note };
    } catch (e: any) {
      return { success: false, error: e.message || 'Server error' };
    }
  }

  const currentApp = await getMembershipApplication(id);
  if (!currentApp) {
    return { success: false, error: 'Applicant record not found in Base44' };
  }

  const existingNotes: AdminNote[] = currentApp.admin_notes || [];
  const newNote: AdminNote = {
    id: `note-${Date.now()}`,
    author,
    text,
    created_at: new Date().toISOString(),
  };

  const updatedNotes = [newNote, ...existingNotes];
  const updated = await updateMembershipApplication(id, { admin_notes: updatedNotes });

  const applicantName = `${currentApp.first_name} ${currentApp.last_name}`;
  addActivityLog(
    author,
    'Added Admin Internal Note',
    `Note for ${applicantName}: "${text.substring(0, 60)}${text.length > 60 ? '...' : ''}"`,
    'note_added',
    id,
    applicantName
  );

  return { success: true, application: updated || currentApp, note: newNote };
}

export async function sendInterviewReminder(id: string) {
  if (typeof window !== 'undefined') {
    try {
      const res = await fetch(`/api/applications/${id}/reminder`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      if (!res.ok) return { success: false, error: data.error || 'Failed to send reminder' };
      return { success: true, message: data.message };
    } catch (e: any) {
      return { success: false, error: e.message || 'Server error' };
    }
  }

  const currentApp = await getMembershipApplication(id);
  if (!currentApp || !currentApp.interview_schedule) {
    return { success: false, error: 'No interview schedule found for this applicant' };
  }

  const applicantName = `${currentApp.first_name} ${currentApp.last_name}`;
  const remEmail = generateInterviewReminderEmail(currentApp, currentApp.interview_schedule);
  const result = await recordEmailDispatch(
    currentApp.email,
    applicantName,
    'reminder',
    remEmail.subject,
    remEmail.html
  );

  return { success: result.success, message: `Reminder sent to ${applicantName}`, error: result.error };
}

export async function createNewCandidate(appData: Partial<MembershipApplication>) {
  if (typeof window !== 'undefined') {
    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(appData),
      });
      const data = await res.json();
      if (!res.ok) return { success: false, error: data.error || 'Failed to create candidate' };
      return { success: true, application: data };
    } catch (e: any) {
      return { success: false, error: e.message || 'Server error' };
    }
  }

  const payload = {
    status: 'pending' as const,
    ...appData,
  };
  const created = await createMembershipApplication(payload);
  if (!created) {
    return { success: false, error: 'Failed to save application to Base44' };
  }

  const emailData = generateConfirmationEmail(created);
  await recordEmailDispatch(
    created.email,
    `${created.first_name} ${created.last_name}`,
    'confirmation',
    emailData.subject,
    emailData.html
  );

  addActivityLog(
    'Public Applicant Portal',
    'New Application Submitted',
    `Application received for ${created.first_name} ${created.last_name} (${created.profession})`,
    'status_change',
    created.id,
    `${created.first_name} ${created.last_name}`
  );

  return { success: true, application: created };
}

export async function sendTestEmail(recipientEmail: string, templateType: string) {
  if (typeof window !== 'undefined') {
    try {
      const res = await fetch('/api/test-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recipient_email: recipientEmail, template_type: templateType }),
      });
      const data = await res.json();
      return { success: data.success, error: data.error, redirectedTo: data.redirectedTo };
    } catch (e: any) {
      return { success: false, error: e.message || 'Failed to dispatch test email' };
    }
  }

  const allApps = await fetchMembershipApplications();
  const sampleApp = allApps[0] || (SEED_APPLICATIONS[0] as MembershipApplication);
  const recipientName = `${sampleApp.first_name} ${sampleApp.last_name}`;

  let subject = 'Test Email from Rotary Club of Makati Admin Portal';
  let html = '<p>This is a test email sent using Resend.</p>';

  if (templateType === 'confirmation') {
    const data = generateApprovalEmail(sampleApp as any);
    subject = data.subject;
    html = data.html;
  } else if (templateType === 'interview_invitation') {
    const schedule = sampleApp.interview_schedule || {
      date: '2026-08-15',
      time: '15:00',
      venue: 'The Peninsula Manila',
      interviewer: 'Membership Committee',
    };
    const data = generateInterviewInvitationEmail(sampleApp as any, schedule);
    subject = data.subject;
    html = data.html;
  } else if (templateType === 'request_info') {
    const data = generateRequestInfoEmail(sampleApp as any, 'Please submit PRC license copy and passport photo.');
    subject = data.subject;
    html = data.html;
  } else if (templateType === 'rejection') {
    const data = generateRejectionEmail(sampleApp as any);
    subject = data.subject;
    html = data.html;
  }

  const emailResult = await recordEmailDispatch(
    recipientEmail,
    recipientName,
    (templateType as any) || 'confirmation',
    subject,
    html
  );
  return { success: emailResult.success, error: emailResult.error, redirectedTo: emailResult.redirectedTo };
}
