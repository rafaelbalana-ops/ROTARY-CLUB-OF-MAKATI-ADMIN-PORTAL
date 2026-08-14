import type { MembershipApplication, InterviewSchedule } from '../types.js';

const ROTARY_GOLD = '#D4A62A';
const ROTARY_NAVY = '#00246B';
const CHARCOAL = '#1F2937';

export function getHeaderHtml(title: string): string {
  return `
    <div style="background-color: #0F172A; padding: 28px 20px; text-align: center; border-bottom: 4px solid ${ROTARY_GOLD}; font-family: 'Georgia', serif;">
      <div style="display: inline-block; width: 54px; height: 54px; background-color: ${ROTARY_GOLD}; border-radius: 50%; line-height: 54px; color: #0F172A; font-weight: bold; font-size: 24px; margin-bottom: 12px; font-family: sans-serif;">
        ⚙️
      </div>
      <h1 style="color: #FFFFFF; font-size: 22px; margin: 0; font-weight: 700; letter-spacing: 0.5px; text-transform: uppercase;">
        ROTARY CLUB OF MAKATI
      </h1>
      <p style="color: ${ROTARY_GOLD}; font-size: 13px; margin: 4px 0 0 0; text-transform: uppercase; letter-spacing: 1px; font-family: sans-serif;">
        District 3830 • Philippines
      </p>
      <div style="margin-top: 16px; border-top: 1px solid rgba(212,166,42,0.3); padding-top: 12px;">
        <span style="color: #E2E8F0; font-size: 15px; font-weight: 600; font-family: sans-serif;">${title}</span>
      </div>
    </div>
  `;
}

export function getFooterHtml(): string {
  return `
    <div style="background-color: #F8FAFC; padding: 24px 20px; border-top: 1px solid #E2E8F0; text-align: center; font-family: sans-serif; font-size: 12px; color: #64748B;">
      <p style="margin: 0 0 8px 0; font-weight: 600; color: #334155; font-size: 13px;">
        Rotary Club of Makati Membership Committee
      </p>
      <p style="margin: 0 0 8px 0; line-height: 1.5;">
        Rotary Club of Makati Secretariat, The Peninsula Manila, Ayala Ave corner Makati Ave, Makati City, Metro Manila
      </p>
      <p style="margin: 0; color: #94A3B8;">
        Service Above Self • Object of Rotary • The Four-Way Test
      </p>
      <div style="margin-top: 12px; padding-top: 12px; border-top: 1px dashed #CBD5E1; color: #94A3B8;">
        This is an official automated notification from the Rotary Club of Makati Admin Portal.
      </div>
    </div>
  `;
}

// 1. Application Received Confirmation Email
export function generateConfirmationEmail(app: MembershipApplication) {
  const subject = `[Rotary Club of Makati] Membership Application Received - ${app.first_name} ${app.last_name}`;
  const html = `
    <div style="max-width: 620px; margin: 0 auto; background-color: #FFFFFF; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: ${CHARCOAL}; border: 1px solid #E2E8F0; border-radius: 8px; overflow: hidden; line-height: 1.6;">
      ${getHeaderHtml('Application Received')}
      <div style="padding: 32px 28px;">
        <p style="font-size: 16px; margin-top: 0;">Dear <strong>${app.first_name} ${app.last_name}</strong>,</p>
        
        <p>Thank you for submitting your application to join the <strong>Rotary Club of Makati</strong>. We appreciate your interest in our fellowship, service initiatives, and commitment to leadership excellence.</p>
        
        <div style="background-color: #FEFCE8; border-left: 4px solid ${ROTARY_GOLD}; padding: 16px 20px; margin: 24px 0; border-radius: 0 6px 6px 0;">
          <p style="margin: 0; font-weight: 600; color: #854D0E; font-size: 14px;">Application Summary</p>
          <ul style="margin: 8px 0 0 0; padding-left: 20px; color: #713F12; font-size: 14px;">
            <li><strong>Applicant Name:</strong> ${app.first_name} ${app.last_name}</li>
            <li><strong>Email:</strong> ${app.email}</li>
            <li><strong>Classification:</strong> ${app.classification || app.profession}</li>
            <li><strong>Current Status:</strong> <span style="background-color: #FEF3C7; color: #92400E; padding: 2px 8px; border-radius: 12px; font-weight: 600; font-size: 12px;">Under Review</span></li>
          </ul>
        </div>

        <p>Your application is currently being evaluated by our Membership Committee. Our committee reviews professional background, service orientation, and alignment with Rotary values.</p>

        <p style="background-color: #F8FAFC; border: 1px solid #E2E8F0; padding: 16px; border-radius: 6px; font-size: 14px; color: #475569;">
          <strong>What happens next?</strong><br/>
          If your background matches our current classification needs, our Secretariat will contact you regarding the next step in the admission process, which includes an interview and orientation session.
        </p>

        <p style="margin-top: 28px; margin-bottom: 0;">Yours in Rotary Service,<br/>
        <strong>Membership Committee</strong><br/>
        Rotary Club of Makati</p>
      </div>
      ${getFooterHtml()}
    </div>
  `;
  return { subject, html };
}

// 2. Approval & Interview Schedule Invitation Email
export function generateInterviewInvitationEmail(app: MembershipApplication, schedule: InterviewSchedule) {
  const subject = `[Rotary Club of Makati] Interview & Orientation Invitation - ${app.first_name} ${app.last_name}`;
  const html = `
    <div style="max-width: 620px; margin: 0 auto; background-color: #FFFFFF; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: ${CHARCOAL}; border: 1px solid #E2E8F0; border-radius: 8px; overflow: hidden; line-height: 1.6;">
      ${getHeaderHtml('Membership Application Approved & Interview Scheduled')}
      <div style="padding: 32px 28px;">
        <p style="font-size: 16px; margin-top: 0;">Dear <strong>${app.first_name} ${app.last_name}</strong>,</p>
        
        <p>We are pleased to inform you that your initial membership application for the <strong>Rotary Club of Makati</strong> has been <strong>approved by the Membership Committee</strong> for the interview stage!</p>

        <p>You are cordially invited to an interview and orientation meeting as detailed below:</p>

        <div style="background-color: #0F172A; color: #FFFFFF; padding: 24px; border-radius: 8px; margin: 24px 0; border: 1px solid ${ROTARY_GOLD};">
          <h3 style="color: ${ROTARY_GOLD}; margin: 0 0 16px 0; font-size: 18px; border-bottom: 1px solid rgba(212,166,42,0.3); padding-bottom: 8px;">
            🗓️ Interview & Orientation Schedule
          </h3>
          <table style="width: 100%; border-collapse: collapse; font-size: 14px; color: #F8FAFC;">
            <tr>
              <td style="padding: 6px 0; color: #94A3B8; width: 140px;"><strong>Date:</strong></td>
              <td style="padding: 6px 0; font-weight: 600; color: #FFFFFF;">${schedule.date}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #94A3B8;"><strong>Time:</strong></td>
              <td style="padding: 6px 0; font-weight: 600; color: ${ROTARY_GOLD}; font-size: 15px;">${schedule.time}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #94A3B8;"><strong>Venue / Link:</strong></td>
              <td style="padding: 6px 0; font-weight: 600; color: #FFFFFF;">${schedule.venue}</td>
            </tr>
            ${schedule.meeting_link ? `
            <tr>
              <td style="padding: 6px 0; color: #94A3B8;"><strong>Meeting Link:</strong></td>
              <td style="padding: 6px 0;"><a href="${schedule.meeting_link}" target="_blank" style="color: ${ROTARY_GOLD}; text-decoration: underline;">Click Here to Join Meeting</a></td>
            </tr>
            ` : ''}
            <tr>
              <td style="padding: 6px 0; color: #94A3B8;"><strong>Interviewer:</strong></td>
              <td style="padding: 6px 0; color: #E2E8F0;">${schedule.interviewer || 'Rotary Club Officer'}</td>
            </tr>
          </table>
        </div>

        ${schedule.notes ? `
        <div style="background-color: #F8FAFC; border-left: 3px solid #3B82F6; padding: 14px 18px; margin-bottom: 20px; font-size: 14px; color: #334155;">
          <strong>Special Instructions:</strong><br/>
          ${schedule.notes}
        </div>
        ` : ''}

        <div style="background-color: #FEFCE8; border: 1px solid #FEF08A; padding: 16px; border-radius: 6px; font-size: 14px; margin-bottom: 24px;">
          <strong style="color: #854D0E;">Preparation Instructions:</strong>
          <ul style="margin: 8px 0 0 0; padding-left: 20px; color: #713F12;">
            <li>Please confirm your availability by replying to this email.</li>
            <li>Be prepared to discuss your professional background, classification, and interest in community service.</li>
            <li>Business or formal attire is required.</li>
          </ul>
        </div>

        <p>If you need to reschedule or have any questions, please notify the Secretariat at your earliest convenience.</p>

        <p style="margin-top: 28px; margin-bottom: 0;">Warm regards,<br/>
        <strong>Membership & Admissions Committee</strong><br/>
        Rotary Club of Makati</p>
      </div>
      ${getFooterHtml()}
    </div>
  `;
  return { subject, html };
}

// 3. Request Additional Information Email
export function generateRequestInfoEmail(app: MembershipApplication, requestDetails: string) {
  const subject = `[Rotary Club of Makati] Action Required: Additional Information Requested - ${app.first_name} ${app.last_name}`;
  const html = `
    <div style="max-width: 620px; margin: 0 auto; background-color: #FFFFFF; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: ${CHARCOAL}; border: 1px solid #E2E8F0; border-radius: 8px; overflow: hidden; line-height: 1.6;">
      ${getHeaderHtml('Additional Information Requested')}
      <div style="padding: 32px 28px;">
        <p style="font-size: 16px; margin-top: 0;">Dear <strong>${app.first_name} ${app.last_name}</strong>,</p>
        
        <p>Thank you for your application to the <strong>Rotary Club of Makati</strong>. In order to complete the evaluation of your membership profile, the Membership Committee requires additional information.</p>

        <div style="background-color: #EFF6FF; border: 1px solid #BFDBFE; border-left: 4px solid #2563EB; padding: 20px; border-radius: 6px; margin: 24px 0;">
          <h4 style="margin: 0 0 10px 0; color: #1E40AF; font-size: 15px;">Requested Information / Documents:</h4>
          <p style="margin: 0; color: #1E3A8A; font-size: 14px; white-space: pre-wrap;">${requestDetails}</p>
        </div>

        <p>Please send the requested information or documents as a direct reply to this email at your earliest convenience so that we may proceed with reviewing your application.</p>

        <p style="margin-top: 28px; margin-bottom: 0;">Sincerely,<br/>
        <strong>Membership Committee</strong><br/>
        Rotary Club of Makati</p>
      </div>
      ${getFooterHtml()}
    </div>
  `;
  return { subject, html };
}

// 4. Rejection Email
export function generateRejectionEmail(app: MembershipApplication) {
  const subject = `[Rotary Club of Makati] Update regarding your Membership Application - ${app.first_name} ${app.last_name}`;
  const html = `
    <div style="max-width: 620px; margin: 0 auto; background-color: #FFFFFF; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: ${CHARCOAL}; border: 1px solid #E2E8F0; border-radius: 8px; overflow: hidden; line-height: 1.6;">
      ${getHeaderHtml('Application Status Update')}
      <div style="padding: 32px 28px;">
        <p style="font-size: 16px; margin-top: 0;">Dear <strong>${app.first_name} ${app.last_name}</strong>,</p>
        
        <p>Thank you for your interest in joining the <strong>Rotary Club of Makati</strong> and for taking the time to submit your application and background information.</p>

        <p>The Membership Committee has carefully reviewed your application alongside our current professional classification roster and membership quota requirements for this Rotary year.</p>

        <p>Due to Rotary classification balance constraints and capacity limitations, we regret to inform you that we are unable to advance your membership application at this time.</p>

        <div style="background-color: #F8FAFC; border: 1px solid #E2E8F0; padding: 18px; border-radius: 6px; margin: 24px 0; font-size: 14px; color: #475569;">
          We deeply respect your professional achievements and dedication to community service. We welcome you to participate in our open public community projects and flagship club events in Makati.
        </div>

        <p>We wish you continued success in your professional and community endeavors.</p>

        <p style="margin-top: 28px; margin-bottom: 0;">Sincerely,<br/>
        <strong>The Membership Committee</strong><br/>
        Rotary Club of Makati</p>
      </div>
      ${getFooterHtml()}
    </div>
  `;
  return { subject, html };
}

// 5. 24-Hour Interview Reminder Email
export function generateInterviewReminderEmail(app: MembershipApplication, schedule: InterviewSchedule) {
  const subject = `[REMINDER] Rotary Club of Makati Interview Tomorrow - ${app.first_name} ${app.last_name}`;
  const html = `
    <div style="max-width: 620px; margin: 0 auto; background-color: #FFFFFF; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: ${CHARCOAL}; border: 1px solid #E2E8F0; border-radius: 8px; overflow: hidden; line-height: 1.6;">
      ${getHeaderHtml('Interview & Orientation Reminder')}
      <div style="padding: 32px 28px;">
        <p style="font-size: 16px; margin-top: 0;">Dear <strong>${app.first_name} ${app.last_name}</strong>,</p>
        
        <p>This is a friendly reminder that your Rotary Club of Makati membership interview and orientation session is scheduled for <strong>tomorrow</strong>.</p>

        <div style="background-color: #FEFCE8; border: 2px solid ${ROTARY_GOLD}; padding: 20px; border-radius: 8px; margin: 24px 0;">
          <h4 style="margin: 0 0 12px 0; color: #854D0E; font-size: 16px;">⏰ Interview Details</h4>
          <p style="margin: 4px 0; font-size: 14px; color: #1E293B;"><strong>Date:</strong> ${schedule.date}</p>
          <p style="margin: 4px 0; font-size: 14px; color: #1E293B;"><strong>Time:</strong> <span style="color: #D97706; font-weight: bold;">${schedule.time}</span></p>
          <p style="margin: 4px 0; font-size: 14px; color: #1E293B;"><strong>Venue:</strong> ${schedule.venue}</p>
          ${schedule.meeting_link ? `<p style="margin: 4px 0; font-size: 14px;"><strong>Link:</strong> <a href="${schedule.meeting_link}" target="_blank" style="color: #2563EB;">${schedule.meeting_link}</a></p>` : ''}
          <p style="margin: 4px 0; font-size: 14px; color: #1E293B;"><strong>Interviewer:</strong> ${schedule.interviewer || 'Membership Committee'}</p>
        </div>

        <p>Please arrive 10 minutes prior to your scheduled time. If you experience any urgent delays, please contact the Secretariat immediately.</p>

        <p style="margin-top: 28px; margin-bottom: 0;">Best regards,<br/>
        <strong>Rotary Club of Makati Secretariat</strong></p>
      </div>
      ${getFooterHtml()}
    </div>
  `;
  return { subject, html };
}

// 6. Application Approved Email
export function generateApprovalEmail(app: MembershipApplication) {
  const subject = `[Rotary Club of Makati] Membership Application Approved - Welcome!`;
  const html = `
    <div style="max-width: 620px; margin: 0 auto; background-color: #FFFFFF; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: ${CHARCOAL}; border: 1px solid #E2E8F0; border-radius: 8px; overflow: hidden; line-height: 1.6;">
      ${getHeaderHtml('Membership Application Approved')}
      <div style="padding: 32px 28px;">
        <p style="font-size: 16px; margin-top: 0;">Dear <strong>${app.first_name} ${app.last_name}</strong>,</p>
        
        <p>On behalf of the Board of Directors and the entire membership of the <strong>Rotary Club of Makati</strong>, we are thrilled to formally inform you that your membership application has been <strong>APPROVED</strong>!</p>

        <div style="background-color: #ECFDF5; border: 1px solid #A7F3D0; border-left: 4px solid #10B981; padding: 20px; border-radius: 6px; margin: 24px 0;">
          <h4 style="margin: 0 0 8px 0; color: #065F46; font-size: 16px;">🎉 Welcome to Rotary District 3830</h4>
          <p style="margin: 0; color: #047857; font-size: 14px;">
            Your classification as <strong>${app.classification || app.profession}</strong> has been officially confirmed. You are now designated for formal induction into the Rotary Club of Makati.
          </p>
        </div>

        <p>Our Secretariat will reach out shortly regarding induction ceremony details, badge pin presentation, and club meeting schedules at The Peninsula Manila.</p>

        <p style="margin-top: 28px; margin-bottom: 0;">In Rotary Fellowship,<br/>
        <strong>Membership Committee Chair & Board of Directors</strong><br/>
        Rotary Club of Makati</p>
      </div>
      ${getFooterHtml()}
    </div>
  `;
  return { subject, html };
}

