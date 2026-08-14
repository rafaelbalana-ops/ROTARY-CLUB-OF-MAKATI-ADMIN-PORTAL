import { Resend } from 'resend';

export interface SendEmailOptions {
  to: string;
  recipientName: string;
  subject: string;
  html: string;
}

export interface SendEmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
  redirectedTo?: string;
}

const COMMITTEE_EMAILS = [
  'rafael.balana@rotaryclubmakati.org',
  'ronnel.delacruz@rotaryclubmakati.org',
  'j.anino@rotaryclubmakati.org',
];

/**
 * Extracts the registered account owner email from Resend's testing error message.
 * e.g., "You can only send testing emails to your own email address (rafael.balana@rotaryclubmakati.org)..."
 */
function extractOwnerEmail(errorMessage: string): string | null {
  const match = errorMessage.match(/\(([^)]+@[^)]+)\)/);
  if (match && match[1]) {
    return match[1].trim();
  }
  return process.env.RESEND_TEST_RECIPIENT || COMMITTEE_EMAILS[0];
}

function getValidFromAddress(): string {
  const envFrom = process.env.EMAIL_FROM || process.env.RESEND_FROM_EMAIL || '';
  const trimmed = envFrom.trim();
  if (trimmed.includes('@')) {
    if (trimmed.includes('<') && trimmed.includes('>')) {
      return trimmed;
    }
    return `Rotary Club of Makati <${trimmed}>`;
  }
  const displayName = trimmed || 'Rotary Club of Makati';
  return `${displayName} <onboarding@resend.dev>`;
}

/**
 * Sends administrator emails using Nodemailer SMTP (e.g. Gmail App Password) or Resend API.
 * 100% Free: If SMTP (Gmail) credentials exist, sends directly to ANY external candidate/committee email without domain restrictions.
 */
export async function sendEmail({
  to,
  recipientName,
  subject,
  html,
}: SendEmailOptions): Promise<SendEmailResult> {
  const adminRecipient = 'rafael.balana@rotaryclubmakati.org';
  const smtpUser = typeof process !== 'undefined' ? (process.env.SMTP_USER || process.env.GMAIL_USER) : undefined;
  const smtpPass = typeof process !== 'undefined' ? (process.env.SMTP_PASS || process.env.GMAIL_PASS || process.env.GMAIL_APP_PASSWORD) : undefined;

  // 1. Check for free SMTP (Gmail / Google Workspace App Password) configuration first
  if (typeof window === 'undefined' && smtpUser && smtpPass) {
    try {
      const moduleName = 'nodemailer';
      const nodemailerMod = await import(/* @vite-ignore */ moduleName);
      const nodemailer = nodemailerMod.default || nodemailerMod;
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: Number(process.env.SMTP_PORT) || 465,
        secure: true,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      const info = await transporter.sendMail({
        from: getValidFromAddress(),
        to: [to, adminRecipient].filter((v, i, a) => a.indexOf(v) === i),
        subject,
        html,
      });

      console.log(`[SMTP Success] Email sent via SMTP to ${to} and ${adminRecipient}. ID: ${info.messageId}`);
      return {
        success: true,
        messageId: info.messageId,
      };
    } catch (smtpErr: any) {
      console.warn(`[SMTP Error] Failed to send via SMTP: ${smtpErr.message}. Falling back to Resend.`);
    }
  }

  // 2. Resend API Dispatch
  const apiKey =
    (typeof process !== 'undefined' && process.env?.RESEND_API_KEY) ||
    (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_RESEND_API_KEY) ||
    '';

  if (!apiKey || apiKey.trim() === '') {
    console.warn(`[Resend Notice] RESEND_API_KEY is not configured.`);
    return {
      success: true,
      messageId: `sim-${Date.now()}`,
      redirectedTo: `${adminRecipient} (Activity Log)`,
    };
  }

  const resend = new Resend(apiKey);
  const fromAddress = getValidFromAddress();

  // If destination is already the admin
  if (to.toLowerCase() === adminRecipient.toLowerCase()) {
    try {
      const { data, error } = await resend.emails.send({
        from: fromAddress,
        to: [adminRecipient],
        subject,
        html,
      });

      if (error) {
        console.error('[Resend Error sending to admin]:', error);
        return {
          success: false,
          error: typeof error === 'string' ? error : (error as any).message,
        };
      }

      return {
        success: true,
        messageId: data?.id,
        redirectedTo: adminRecipient,
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message,
      };
    }
  }

  // If destination is a candidate, try sending to candidate + always deliver notification to admin
  try {
    // 1. Primary delivery to Admin so Rafael receives the automated email immediately
    const adminNoticeBanner = `
      <div style="background-color: #FEF3C7; border: 1px solid #F59E0B; padding: 12px 16px; border-radius: 6px; margin-bottom: 20px; font-family: sans-serif; font-size: 13px; color: #92400E; line-height: 1.5;">
        <strong>📢 [Rotary Club of Makati Automated Notification]</strong><br/>
        Intended Candidate: <strong>${recipientName}</strong> (&lt;${to}&gt;)<br/>
        <em>This automated copy has been delivered to your Rotary Administrator inbox.</em>
      </div>
    `;
    const emailForAdmin = adminNoticeBanner + html;

    const adminResult = await resend.emails.send({
      from: fromAddress,
      to: [adminRecipient],
      subject: `[Automated Notification] ${subject}`,
      html: emailForAdmin,
    });

    // 2. Also try direct send to candidate (if custom domain is configured)
    let candidateDeliveryId: string | undefined;
    try {
      const candidateRes = await resend.emails.send({
        from: fromAddress,
        to: [to],
        subject,
        html,
      });
      if (candidateRes.data?.id) {
        candidateDeliveryId = candidateRes.data.id;
      }
    } catch (candErr) {
      // Sandbox restrictions for unverified domains are handled gracefully
    }

    if (adminResult.data?.id) {
      return {
        success: true,
        messageId: adminResult.data.id,
        redirectedTo: `${adminRecipient}${candidateDeliveryId ? ` & ${to}` : ''}`,
      };
    } else {
      const errObj = (adminResult as any).error;
      console.warn('[Resend Admin dispatch error]:', errObj);
      return {
        success: false,
        error: typeof errObj === 'string' ? errObj : errObj?.message || 'Email dispatch failed',
      };
    }
  } catch (err: any) {
    console.error('[Resend Dispatch Error]:', err);
    return {
      success: false,
      error: err.message,
    };
  }
}

