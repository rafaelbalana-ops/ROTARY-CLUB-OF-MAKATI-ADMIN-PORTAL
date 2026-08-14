import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  fetchMembershipApplications,
  getMembershipApplication,
  createMembershipApplication,
  updateMembershipApplication,
  deleteMembershipApplication,
  fetchContactMessages,
  fetchBookRequests,
} from './src/lib/base44Client.js';
import {
  generateConfirmationEmail,
  generateInterviewInvitationEmail,
  generateRequestInfoEmail,
  generateRejectionEmail,
  generateInterviewReminderEmail,
  generateApprovalEmail,
} from './src/lib/emailTemplates.js';
import { sendEmail } from './src/lib/emailService.js';
import { MembershipApplication, ActivityLog, EmailLog, InterviewSchedule, AdminNote } from './src/types';

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory activity logs and email logs cache for admin portal runtime audit trail
let activityLogs: ActivityLog[] = [
  {
    id: 'act-init-1',
    timestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
    actor: 'System Admin',
    action: 'Base44 Database Synchronization Initialized',
    details: 'Connected to Base44 REST Endpoint (appId: 6a72d8f1f6ea4b690fe14bb8)',
    type: 'status_change',
  },
];

let emailLogs: EmailLog[] = [];

function addActivityLog(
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
  // Keep last 100
  if (activityLogs.length > 100) activityLogs = activityLogs.slice(0, 100);
}

async function recordEmailDispatch(
  recipient_email: string,
  recipient_name: string,
  template_type: EmailLog['template_type'],
  subject: string,
  html_content: string
): Promise<{ success: boolean; error?: string; messageId?: string; redirectedTo?: string }> {
  // Send email via official Resend API SDK
  const result = await sendEmail({
    to: recipient_email,
    recipientName: recipient_name,
    subject,
    html: html_content,
  });

  const log: EmailLog = {
    id: `email-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    timestamp: new Date().toISOString(),
    recipient_email,
    recipient_name,
    template_type,
    subject,
    status: result.success ? 'delivered' : 'failed',
    body_preview: subject,
    html_content,
  };
  emailLogs.unshift(log);
  if (emailLogs.length > 200) emailLogs = emailLogs.slice(0, 200);

  addActivityLog(
    'Automated Email Dispatcher',
    `Sent ${template_type.replace('_', ' ').toUpperCase()} Email`,
    `To ${recipient_name} (${recipient_email}): "${subject}" ${result.success ? '(Sent via Resend API)' : `(Failed: ${result.error})`}`,
    'email_sent',
    undefined,
    recipient_name
  );

  return {
    success: result.success,
    error: result.error,
    messageId: result.messageId,
    redirectedTo: result.redirectedTo,
  };
}

// Default sample applications if Base44 database happens to be empty upon initial connection
const SEED_APPLICATIONS = [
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
    status: 'pending' as const,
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
    status: 'orientation_scheduled' as const,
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
    status: 'approved' as const,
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
    status: 'reviewing' as const,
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
    status: 'rejected' as const,
  },
];

// --- API ROUTES ---

// 1. Get all Membership Applications
app.get('/api/applications', async (req, res) => {
  try {
    const apps = await fetchMembershipApplications();
    res.json(apps);
  } catch (err: any) {
    console.error('API /api/applications error:', err);
    res.status(500).json({ error: 'Failed to fetch membership applications from Base44' });
  }
});

// 2. Get single Membership Application
app.get('/api/applications/:id', async (req, res) => {
  try {
    const appRecord = await getMembershipApplication(req.params.id);
    if (!appRecord) {
      return res.status(404).json({ error: 'Application not found' });
    }
    res.json(appRecord);
  } catch (err: any) {
    res.status(500).json({ error: 'Error fetching application details' });
  }
});

// 3. Create new Membership Application (Simulates submission from public portal or admin entry)
app.post('/api/applications', async (req, res) => {
  try {
    const payload = {
      status: 'pending' as const,
      ...req.body,
    };
    const created = await createMembershipApplication(payload);
    if (!created) {
      return res.status(500).json({ error: 'Failed to save application to Base44' });
    }

    // Trigger Automated Submission Confirmation Email
    const emailData = generateConfirmationEmail(created);
    recordEmailDispatch(created.email, `${created.first_name} ${created.last_name}`, 'confirmation', emailData.subject, emailData.html);

    addActivityLog(
      'Public Applicant Portal',
      'New Application Submitted',
      `Application received for ${created.first_name} ${created.last_name} (${created.profession})`,
      'status_change',
      created.id,
      `${created.first_name} ${created.last_name}`
    );

    res.status(201).json(created);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to process application' });
  }
});

// 4. Update Application Status & Records
app.put('/api/applications/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const currentApp = await getMembershipApplication(id);
    if (!currentApp) {
      return res.status(404).json({ error: 'Applicant record not found' });
    }

    const updated = await updateMembershipApplication(id, req.body);
    if (!updated) {
      return res.status(500).json({ error: 'Failed to update record in Base44' });
    }

    let emailResult: { success: boolean; error?: string; redirectedTo?: string } | null = null;

    // Trigger automated emails if status changed
    if (req.body.status && req.body.status !== currentApp.status) {
      const applicantName = `${updated.first_name} ${updated.last_name}`;
      const recipientEmail = updated.email;

      if (req.body.status === 'approved') {
        const appEmail = generateApprovalEmail(updated);
        emailResult = await recordEmailDispatch(recipientEmail, applicantName, 'confirmation', appEmail.subject, appEmail.html);
      } else if (req.body.status === 'rejected') {
        const rejEmail = generateRejectionEmail(updated);
        emailResult = await recordEmailDispatch(recipientEmail, applicantName, 'rejection', rejEmail.subject, rejEmail.html);
      }

      addActivityLog(
        'Admin Portal',
        `Status Changed to ${req.body.status.toUpperCase()}`,
        `Updated status for ${applicantName} from ${currentApp.status} to ${req.body.status}`,
        'status_change',
        updated.id,
        applicantName
      );
    }

    res.json({
      application: updated,
      ...updated,
      emailSent: emailResult ? emailResult.success : true,
      emailError: emailResult?.error,
      redirectedTo: emailResult?.redirectedTo,
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to update application' });
  }
});

// 4b. Delete Application
app.delete('/api/applications/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const currentApp = await getMembershipApplication(id);
    const applicantName = currentApp ? `${currentApp.first_name} ${currentApp.last_name}` : 'Applicant';

    await deleteMembershipApplication(id);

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
    res.status(500).json({ error: 'Failed to delete application' });
  }
});

// 5. Schedule Interview & Approve
app.post('/api/applications/:id/schedule', async (req, res) => {
  try {
    const { id } = req.params;
    const { date, time, venue, meeting_link, interviewer, notes } = req.body;

    const currentApp = await getMembershipApplication(id);
    if (!currentApp) {
      return res.status(404).json({ error: 'Applicant record not found' });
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

    const updated = await updateMembershipApplication(id, updatePayload);
    if (!updated) {
      return res.status(500).json({ error: 'Failed to update Base44 database' });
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
    res.status(500).json({ error: 'Failed to schedule interview' });
  }
});

// 6. Request Additional Information
app.post('/api/applications/:id/request-info', async (req, res) => {
  try {
    const { id } = req.params;
    const { requestDetails } = req.body;

    const currentApp = await getMembershipApplication(id);
    if (!currentApp) {
      return res.status(404).json({ error: 'Applicant record not found' });
    }

    const updatePayload: Partial<MembershipApplication> = {
      status: 'reviewing',
      requested_info_details: requestDetails,
    };

    const updated = await updateMembershipApplication(id, updatePayload);
    if (!updated) {
      return res.status(500).json({ error: 'Failed to update Base44 database' });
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
    res.status(500).json({ error: 'Failed to process request' });
  }
});

// 6b. Test Email Dispatch
app.post('/api/test-email', async (req, res) => {
  try {
    const { recipient_email, template_type } = req.body;
    const allApps = await fetchMembershipApplications();
    const sampleApp = allApps[0] || SEED_APPLICATIONS[0];
    const recipientName = `${sampleApp.first_name} ${sampleApp.last_name}`;

    let subject = 'Test Email from Rotary Club of Makati Admin Portal';
    let html = '<p>This is a test email sent using Resend.</p>';

    if (template_type === 'confirmation') {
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
    }

    const emailResult = await recordEmailDispatch(recipient_email, recipientName, template_type || 'confirmation', subject, html);
    res.json({ success: emailResult.success, error: emailResult.error, redirectedTo: emailResult.redirectedTo });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 7. Add Internal Admin Note
app.post('/api/applications/:id/notes', async (req, res) => {
  try {
    const { id } = req.params;
    const { text, author } = req.body;

    const currentApp = await getMembershipApplication(id);
    if (!currentApp) {
      return res.status(404).json({ error: 'Applicant record not found' });
    }

    const existingNotes: AdminNote[] = currentApp.admin_notes || [];
    const newNote: AdminNote = {
      id: `note-${Date.now()}`,
      author: author || 'Admin Officer',
      text,
      created_at: new Date().toISOString(),
    };

    const updatedNotes = [newNote, ...existingNotes];
    const updated = await updateMembershipApplication(id, { admin_notes: updatedNotes });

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
    res.status(500).json({ error: 'Failed to save note' });
  }
});

// 8. Trigger 24-Hour Reminder Email
app.post('/api/applications/:id/reminder', async (req, res) => {
  try {
    const { id } = req.params;
    const currentApp = await getMembershipApplication(id);
    if (!currentApp || !currentApp.interview_schedule) {
      return res.status(400).json({ error: 'No interview schedule found for this applicant' });
    }

    const applicantName = `${currentApp.first_name} ${currentApp.last_name}`;
    const remEmail = generateInterviewReminderEmail(currentApp, currentApp.interview_schedule);
    recordEmailDispatch(currentApp.email, applicantName, 'reminder', remEmail.subject, remEmail.html);

    res.json({ success: true, message: `Reminder sent to ${applicantName}` });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to send reminder' });
  }
});

// 9. Activity Logs Endpoint
app.get('/api/activity-logs', (req, res) => {
  res.json(activityLogs);
});

// 10. Email Dispatches Audit Endpoint
app.get('/api/email-logs', (req, res) => {
  res.json(emailLogs);
});

// 11. Contact Messages Endpoint (Base44)
app.get('/api/contact-messages', async (req, res) => {
  try {
    const messages = await fetchContactMessages();
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch contact messages' });
  }
});

// 12. Book Requests Endpoint (Base44)
app.get('/api/book-requests', async (req, res) => {
  try {
    const requests = await fetchBookRequests();
    res.json(requests);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch book requests' });
  }
});

// 13. Seed Endpoint
app.post('/api/seed', async (req, res) => {
  try {
    const createdApps = [];
    for (const item of SEED_APPLICATIONS) {
      const created = await createMembershipApplication(item);
      if (created) {
        createdApps.push(created);
        const emailData = generateConfirmationEmail(created);
        recordEmailDispatch(created.email, `${created.first_name} ${created.last_name}`, 'confirmation', emailData.subject, emailData.html);
      }
    }
    res.json({ success: true, count: createdApps.length, records: createdApps });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to seed records' });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Rotary Admin Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
