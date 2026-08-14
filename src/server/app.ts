import express, { Request, Response, NextFunction } from 'express';
import {
  serverFetchApplications,
  serverGetApplication,
  serverCreateApplication,
  serverUpdateApplication,
  serverDeleteApplication,
  serverFetchContactMessages,
  serverFetchBookRequests,
} from './base44Backend';
import {
  generateConfirmationEmail,
  generateInterviewInvitationEmail,
  generateRequestInfoEmail,
  generateRejectionEmail,
  generateInterviewReminderEmail,
  generateApprovalEmail,
} from '../lib/emailTemplates';
import { sendEmail } from '../lib/emailService';
import { MembershipApplication, ActivityLog, EmailLog, InterviewSchedule, AdminNote } from '../types';

export const app = express();

// Middleware: JSON parser and CORS/headers setup
app.use(express.json());

// Guarantee every response sends application/json headers
app.use((req: Request, res: Response, next: NextFunction) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  next();
});

// In-memory activity & email audit log storage for admin operations
let activityLogs: ActivityLog[] = [
  {
    id: 'act-init-1',
    timestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
    actor: 'System Admin',
    action: 'Base44 Database Synchronization Initialized',
    details: 'Connected to Base44 Live REST Endpoint',
    type: 'status_change',
  },
];

let emailLogs: EmailLog[] = [];

export function addActivityLog(
  actor: string,
  action: string,
  details: string,
  type: ActivityLog['type'],
  applicant_id?: string,
  applicant_name?: string
) {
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
  activityLogs.unshift(log);
  if (activityLogs.length > 100) activityLogs = activityLogs.slice(0, 100);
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

  const log: EmailLog = {
    id: `email-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    timestamp: new Date().toISOString(),
    recipient_email: recipientEmail,
    recipient_name: recipientName,
    template_type: templateType,
    subject,
    status: result.success ? 'delivered' : 'failed',
    body_preview: subject,
    html_content: htmlContent,
  };
  emailLogs.unshift(log);
  if (emailLogs.length > 200) emailLogs = emailLogs.slice(0, 200);

  addActivityLog(
    'Automated Email Dispatcher',
    `Sent ${templateType.replace('_', ' ').toUpperCase()} Email`,
    `To ${recipientName} (${recipientEmail}): "${subject}" ${result.success ? '(Sent via Resend)' : `(Failed: ${result.error})`}`,
    'email_sent',
    undefined,
    recipientName
  );

  return {
    success: result.success,
    error: result.error,
    messageId: result.messageId,
    redirectedTo: result.redirectedTo,
  };
}

// Router to handle all API operations consistently
const apiRouter = express.Router();

// 0. Healthcheck
apiRouter.get('/health', (req: Request, res: Response) => {
  res.json({ success: true, status: 'ok', timestamp: new Date().toISOString() });
});

// 1. Get all Membership Applications
apiRouter.get('/applications', async (req: Request, res: Response) => {
  try {
    const apps = await serverFetchApplications();
    // Return array directly (and apps.data is handled)
    res.json(apps);
  } catch (err: any) {
    console.error('[API /api/applications error]:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch membership applications from Base44' });
  }
});

// 2. Get single Membership Application
apiRouter.get('/applications/:id', async (req: Request, res: Response) => {
  try {
    const appRecord = await serverGetApplication(req.params.id);
    if (!appRecord) {
      return res.status(404).json({ success: false, error: 'Application not found' });
    }
    res.json(appRecord);
  } catch (err: any) {
    console.error(`[API /api/applications/${req.params.id} error]:`, err);
    res.status(500).json({ success: false, error: 'Error fetching application details' });
  }
});

// 3. Create new Membership Application
apiRouter.post('/applications', async (req: Request, res: Response) => {
  try {
    const payload = {
      status: 'pending' as const,
      ...req.body,
    };
    const created = await serverCreateApplication(payload);
    if (!created) {
      return res.status(500).json({ success: false, error: 'Failed to save application to Base44 database' });
    }

    // Trigger Automated Submission Confirmation Email
    const emailData = generateConfirmationEmail(created);
    recordEmailDispatch(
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

    res.status(201).json({ success: true, application: created, ...created });
  } catch (err: any) {
    console.error('[API POST /api/applications error]:', err);
    res.status(500).json({ success: false, error: 'Failed to process application' });
  }
});

// 4. Update Application Status & Records
apiRouter.put('/applications/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const currentApp = await serverGetApplication(id);
    if (!currentApp) {
      return res.status(404).json({ success: false, error: 'Applicant record not found in Base44' });
    }

    const updated = await serverUpdateApplication(id, req.body);
    if (!updated) {
      return res.status(500).json({ success: false, error: 'Failed to update record in Base44' });
    }

    let emailResult: { success: boolean; error?: string; redirectedTo?: string } | null = null;
    const applicantName = `${updated.first_name} ${updated.last_name}`;
    const recipientEmail = updated.email;

    // Trigger automated decision email
    if (req.body.status === 'approved') {
      const appEmail = generateApprovalEmail(updated);
      emailResult = await recordEmailDispatch(recipientEmail, applicantName, 'confirmation', appEmail.subject, appEmail.html);
    } else if (req.body.status === 'rejected') {
      const rejEmail = generateRejectionEmail(updated);
      emailResult = await recordEmailDispatch(recipientEmail, applicantName, 'rejection', rejEmail.subject, rejEmail.html);
    }

    addActivityLog(
      'Admin Portal',
      `Status Changed to ${(req.body.status || updated.status).toUpperCase()}`,
      `Updated status for ${applicantName} to ${req.body.status || updated.status}`,
      'status_change',
      updated.id,
      applicantName
    );

    res.json({
      success: true,
      application: updated,
      ...updated,
      emailSent: emailResult ? emailResult.success : true,
      emailError: emailResult?.error,
      redirectedTo: emailResult?.redirectedTo,
    });
  } catch (err: any) {
    console.error(`[API PUT /api/applications/${req.params.id} error]:`, err);
    res.status(500).json({ success: false, error: 'Failed to update application' });
  }
});

// 4a. Direct Approve Endpoint
apiRouter.post('/applications/:id/approve', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const currentApp = await serverGetApplication(id);
    if (!currentApp) {
      return res.status(404).json({ success: false, error: 'Applicant record not found' });
    }

    const updated = await serverUpdateApplication(id, { status: 'approved' });
    if (!updated) {
      return res.status(500).json({ success: false, error: 'Failed to update Base44 database' });
    }

    const applicantName = `${updated.first_name} ${updated.last_name}`;
    const recipientEmail = updated.email;

    const appEmail = generateApprovalEmail(updated);
    const emailResult = await recordEmailDispatch(recipientEmail, applicantName, 'confirmation', appEmail.subject, appEmail.html);

    addActivityLog(
      'Admin Portal',
      'Application APPROVED',
      `Approved membership candidate ${applicantName}`,
      'status_change',
      updated.id,
      applicantName
    );

    res.json({
      success: true,
      application: updated,
      emailSent: emailResult.success,
      emailError: emailResult.error,
      redirectedTo: emailResult.redirectedTo,
    });
  } catch (err: any) {
    console.error(`[API POST /api/applications/${req.params.id}/approve error]:`, err);
    res.status(500).json({ success: false, error: 'Failed to approve application' });
  }
});

// 4b. Direct Reject Endpoint
apiRouter.post('/applications/:id/reject', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const currentApp = await serverGetApplication(id);
    if (!currentApp) {
      return res.status(404).json({ success: false, error: 'Applicant record not found' });
    }

    const updated = await serverUpdateApplication(id, { status: 'rejected' });
    if (!updated) {
      return res.status(500).json({ success: false, error: 'Failed to update Base44 database' });
    }

    const applicantName = `${updated.first_name} ${updated.last_name}`;
    const recipientEmail = updated.email;

    const rejEmail = generateRejectionEmail(updated);
    const emailResult = await recordEmailDispatch(recipientEmail, applicantName, 'rejection', rejEmail.subject, rejEmail.html);

    addActivityLog(
      'Admin Portal',
      'Application REJECTED',
      `Rejected membership candidate ${applicantName}`,
      'status_change',
      updated.id,
      applicantName
    );

    res.json({
      success: true,
      application: updated,
      emailSent: emailResult.success,
      emailError: emailResult.error,
      redirectedTo: emailResult.redirectedTo,
    });
  } catch (err: any) {
    console.error(`[API POST /api/applications/${req.params.id}/reject error]:`, err);
    res.status(500).json({ success: false, error: 'Failed to reject application' });
  }
});

// 4c. Delete Application
apiRouter.delete('/applications/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const currentApp = await serverGetApplication(id);
    const applicantName = currentApp ? `${currentApp.first_name} ${currentApp.last_name}` : 'Applicant';

    await serverDeleteApplication(id);

    addActivityLog(
      'Admin Portal',
      'Application Deleted',
      `Permanently removed candidate application for ${applicantName}`,
      'status_change',
      id,
      applicantName
    );

    res.json({ success: true, message: `Application for ${applicantName} deleted successfully` });
  } catch (err: any) {
    console.error(`[API DELETE /api/applications/${req.params.id} error]:`, err);
    res.status(500).json({ success: false, error: 'Failed to delete application' });
  }
});

// 5. Schedule Interview & Update Status
apiRouter.post('/applications/:id/schedule', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { date, time, venue, meeting_link, interviewer, notes } = req.body;

    const currentApp = await serverGetApplication(id);
    if (!currentApp) {
      return res.status(404).json({ success: false, error: 'Applicant record not found' });
    }

    const interviewSchedule: InterviewSchedule = {
      date,
      time,
      venue,
      meeting_link,
      interviewer,
      notes,
      scheduled_at: new Date().toISOString(),
    };

    const updatePayload: Partial<MembershipApplication> = {
      status: 'orientation_scheduled',
      interview_schedule: interviewSchedule,
    };

    const updated = await serverUpdateApplication(id, updatePayload);
    if (!updated) {
      return res.status(500).json({ success: false, error: 'Failed to update Base44 database' });
    }

    const applicantName = `${updated.first_name} ${updated.last_name}`;
    const recipientEmail = updated.email;

    // Trigger Automated Interview Invitation Email via Resend
    const invEmail = generateInterviewInvitationEmail(updated, interviewSchedule);
    const emailResult = await recordEmailDispatch(recipientEmail, applicantName, 'interview_invitation', invEmail.subject, invEmail.html);

    addActivityLog(
      'Admin Portal',
      'Scheduled Interview & Orientation',
      `Scheduled interview for ${applicantName} on ${date} at ${time} (${venue}) with ${interviewer}`,
      'interview_scheduled',
      id,
      applicantName
    );

    res.json({
      success: true,
      application: updated,
      emailSent: emailResult.success,
      emailError: emailResult.error,
      redirectedTo: emailResult.redirectedTo,
    });
  } catch (err: any) {
    console.error(`[API POST /api/applications/${req.params.id}/schedule error]:`, err);
    res.status(500).json({ success: false, error: 'Failed to schedule interview' });
  }
});

// 6. Request Additional Information
apiRouter.post('/applications/:id/request-info', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { requestDetails } = req.body;

    const currentApp = await serverGetApplication(id);
    if (!currentApp) {
      return res.status(404).json({ success: false, error: 'Applicant record not found' });
    }

    const updatePayload: Partial<MembershipApplication> = {
      status: 'reviewing',
      requested_info_details: requestDetails,
    };

    const updated = await serverUpdateApplication(id, updatePayload);
    if (!updated) {
      return res.status(500).json({ success: false, error: 'Failed to update Base44 database' });
    }

    const applicantName = `${updated.first_name} ${updated.last_name}`;
    const recipientEmail = updated.email;

    // Dispatch Request Additional Info Email via Resend
    const infoEmail = generateRequestInfoEmail(updated, requestDetails);
    const emailResult = await recordEmailDispatch(recipientEmail, applicantName, 'request_info', infoEmail.subject, infoEmail.html);

    addActivityLog(
      'Admin Portal',
      'Requested Additional Information',
      `Sent document/information request to ${applicantName}: "${requestDetails}"`,
      'info_requested',
      id,
      applicantName
    );

    res.json({
      success: true,
      application: updated,
      emailSent: emailResult.success,
      emailError: emailResult.error,
      redirectedTo: emailResult.redirectedTo,
    });
  } catch (err: any) {
    console.error(`[API POST /api/applications/${req.params.id}/request-info error]:`, err);
    res.status(500).json({ success: false, error: 'Failed to process request' });
  }
});

// 7. Add Internal Admin Note
apiRouter.post('/applications/:id/notes', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { text, author } = req.body;

    const currentApp = await serverGetApplication(id);
    if (!currentApp) {
      return res.status(404).json({ success: false, error: 'Applicant record not found' });
    }

    const existingNotes: AdminNote[] = currentApp.admin_notes || [];
    const newNote: AdminNote = {
      id: `note-${Date.now()}`,
      author: author || 'Admin Officer',
      text,
      created_at: new Date().toISOString(),
    };

    const updatedNotes = [newNote, ...existingNotes];
    const updated = await serverUpdateApplication(id, { admin_notes: updatedNotes });

    const applicantName = `${currentApp.first_name} ${currentApp.last_name}`;
    addActivityLog(
      author || 'Admin Officer',
      'Added Admin Internal Note',
      `Note for ${applicantName}: "${text.substring(0, 60)}${text.length > 60 ? '...' : ''}"`,
      'note_added',
      id,
      applicantName
    );

    res.json({ success: true, application: updated || currentApp, note: newNote });
  } catch (err: any) {
    console.error(`[API POST /api/applications/${req.params.id}/notes error]:`, err);
    res.status(500).json({ success: false, error: 'Failed to save note' });
  }
});

// 8. Trigger 24-Hour Reminder Email
apiRouter.post('/applications/:id/reminder', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const currentApp = await serverGetApplication(id);
    if (!currentApp || !currentApp.interview_schedule) {
      return res.status(400).json({ success: false, error: 'No interview schedule found for this applicant' });
    }

    const applicantName = `${currentApp.first_name} ${currentApp.last_name}`;
    const remEmail = generateInterviewReminderEmail(currentApp, currentApp.interview_schedule);
    const emailResult = await recordEmailDispatch(currentApp.email, applicantName, 'reminder', remEmail.subject, remEmail.html);

    res.json({ success: emailResult.success, message: `Reminder sent to ${applicantName}`, error: emailResult.error });
  } catch (err: any) {
    console.error(`[API POST /api/applications/${req.params.id}/reminder error]:`, err);
    res.status(500).json({ success: false, error: 'Failed to send reminder' });
  }
});

// 9. Test Email Dispatch
apiRouter.post('/test-email', async (req: Request, res: Response) => {
  try {
    const { recipient_email, template_type } = req.body;
    const allApps = await serverFetchApplications();
    const sampleApp: any = allApps[0] || {
      first_name: 'Candidate',
      last_name: 'Applicant',
      email: recipient_email,
      phone: '+63 900 000 0000',
      profession: 'Executive',
      company: 'Enterprise',
      classification: 'Executive Leadership',
      motivation: 'Service Above Self',
      status: 'pending',
    };
    const recipientName = `${sampleApp.first_name} ${sampleApp.last_name}`;

    let subject = 'Test Email from Rotary Club of Makati Admin Portal';
    let html = '<p>This is a test email sent using Resend.</p>';

    if (template_type === 'confirmation') {
      const data = generateConfirmationEmail(sampleApp as any);
      subject = data.subject;
      html = data.html;
    } else if (template_type === 'approval') {
      const data = generateApprovalEmail(sampleApp as any);
      subject = data.subject;
      html = data.html;
    } else if (template_type === 'interview_invitation') {
      const schedule = sampleApp.interview_schedule || {
        date: '2026-08-15',
        time: '15:00',
        venue: 'The Peninsula Manila',
        interviewer: 'Membership Committee',
      };
      const data = generateInterviewInvitationEmail(sampleApp as any, schedule);
      subject = data.subject;
      html = data.html;
    } else if (template_type === 'request_info') {
      const data = generateRequestInfoEmail(sampleApp as any, 'Please submit PRC license copy and passport photo.');
      subject = data.subject;
      html = data.html;
    } else if (template_type === 'rejection') {
      const data = generateRejectionEmail(sampleApp as any);
      subject = data.subject;
      html = data.html;
    } else if (template_type === 'reminder') {
      const schedule = sampleApp.interview_schedule || {
        date: '2026-08-15',
        time: '15:00',
        venue: 'The Peninsula Manila',
        interviewer: 'Membership Committee',
      };
      const data = generateInterviewReminderEmail(sampleApp as any, schedule);
      subject = data.subject;
      html = data.html;
    }

    const emailResult = await recordEmailDispatch(recipient_email, recipientName, template_type || 'confirmation', subject, html);
    res.json({ success: emailResult.success, error: emailResult.error, redirectedTo: emailResult.redirectedTo });
  } catch (err: any) {
    console.error('[API POST /api/test-email error]:', err);
    res.status(500).json({ success: false, error: err.message || 'Failed to send test email' });
  }
});

// 10. Activity Logs Endpoint
apiRouter.get('/activity-logs', (req: Request, res: Response) => {
  res.json(activityLogs);
});

// 11. Email Dispatches Audit Endpoint
apiRouter.get('/email-logs', (req: Request, res: Response) => {
  res.json(emailLogs);
});

// 12. Contact Messages Endpoint (Base44)
apiRouter.get('/contact-messages', async (req: Request, res: Response) => {
  try {
    const messages = await serverFetchContactMessages();
    res.json(messages);
  } catch (err: any) {
    console.error('[API /api/contact-messages error]:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch contact messages' });
  }
});

// 13. Book Requests Endpoint (Base44)
apiRouter.get('/book-requests', async (req: Request, res: Response) => {
  try {
    const requests = await serverFetchBookRequests();
    res.json(requests);
  } catch (err: any) {
    console.error('[API /api/book-requests error]:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch book requests' });
  }
});

// Mount router on BOTH '/api' and '/' so requests matched by Vercel serverless functions work seamlessly regardless of route prefix
app.use('/api', apiRouter);
app.use('/', apiRouter);

// Fallback JSON 404 for any unmatched /api route
app.use('/api/*', (req: Request, res: Response) => {
  res.status(404).json({ success: false, error: `Endpoint ${req.originalUrl} not found` });
});

// Global error handler ensuring JSON response on unexpected errors
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('[Global Server Error]:', err);
  res.status(500).json({ success: false, error: err?.message || 'Internal Server Error' });
});

export default app;
