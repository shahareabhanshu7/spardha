import { getGoogleAccessToken } from './googleAuth';
import { Event as TournamentEvent, Registration } from '../types';

const GMAIL_API_BASE = 'https://gmail.googleapis.com/gmail/v1/users/me';

// Base64URL encoder helper for UTF-8 RFC 2822 messages
const toBase64Url = (str: string): string => {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
};

/**
 * Send an email directly via Gmail API
 */
export const sendGmailMessage = async ({
  to,
  subject,
  bodyHtml,
  bodyText,
  replyTo,
}: {
  to: string;
  subject: string;
  bodyHtml: string;
  bodyText?: string;
  replyTo?: string;
}): Promise<{ success: boolean; id?: string; error?: string }> => {
  const token = getGoogleAccessToken();
  if (!token) {
    return {
      success: false,
      error: 'Google Account not connected. Please connect your Google account first.',
    };
  }

  const boundary = '----=_Part_' + Math.random().toString(36).substring(2);
  const plainText = bodyText || bodyHtml.replace(/<[^>]+>/g, ' ');

  const rawMessage = [
    `To: ${to}`,
    replyTo ? `Reply-To: ${replyTo}` : '',
    `Subject: =?UTF-8?B?${btoa(unescape(encodeURIComponent(subject)))}?=`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    '',
    `--${boundary}`,
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 7bit',
    '',
    plainText,
    '',
    `--${boundary}`,
    'Content-Type: text/html; charset=UTF-8',
    'Content-Transfer-Encoding: 7bit',
    '',
    bodyHtml,
    '',
    `--${boundary}--`,
  ]
    .filter((line) => line !== '')
    .join('\r\n');

  const base64Encoded = toBase64Url(rawMessage);

  try {
    const res = await fetch(`${GMAIL_API_BASE}/messages/send`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ raw: base64Encoded }),
    });

    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      throw new Error(errJson.error?.message || `Failed to send email via Gmail (${res.status})`);
    }

    const data = await res.json();
    return {
      success: true,
      id: data.id,
    };
  } catch (err: any) {
    console.error('Error sending message via Gmail:', err);
    return {
      success: false,
      error: err.message || 'Failed to send message via Gmail API',
    };
  }
};

/**
 * Send official tournament ticket and registration receipt via Gmail
 */
export const sendRegistrationTicketEmail = async (
  registration: Registration,
  event: TournamentEvent
): Promise<{ success: boolean; id?: string; error?: string }> => {
  const subject = `🎟️ Spardha Confirmation: ${event.title} [${registration.ticketCode}]`;
  const bodyHtml = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
      <div style="background: linear-gradient(135deg, #4f46e5, #7c3aed); padding: 24px; color: #ffffff; text-align: center;">
        <h1 style="margin: 0; font-size: 24px; font-weight: bold;">SPARDHA</h1>
        <p style="margin: 6px 0 0 0; opacity: 0.9; font-size: 14px;">National Sports Tournament Network</p>
      </div>
      
      <div style="padding: 24px; color: #1e293b;">
        <h2 style="font-size: 20px; margin-top: 0; color: #0f172a;">Registration Confirmed! 🏆</h2>
        <p style="font-size: 14px; line-height: 1.6; color: #475569;">
          Dear <strong>${registration.athleteName}</strong>, your spot in <strong>${event.title}</strong> has been secured.
        </p>

        <div style="background: #f8fafc; border: 2px dashed #cbd5e1; border-radius: 8px; padding: 18px; margin: 20px 0; text-align: center;">
          <div style="font-size: 12px; text-transform: uppercase; letter-spacing: 1px; color: #64748b; font-weight: bold;">Official Ticket Code</div>
          <div style="font-size: 24px; font-family: monospace; font-weight: 800; color: #4f46e5; letter-spacing: 2px; margin: 6px 0;">${registration.ticketCode}</div>
          <div style="font-size: 11px; color: #94a3b8;">Present this ticket code at registration desk during check-in.</div>
        </div>

        <table style="width: 100%; border-collapse: collapse; font-size: 14px; margin: 16px 0;">
          <tr>
            <td style="padding: 8px 0; color: #64748b;">Sport:</td>
            <td style="padding: 8px 0; font-weight: bold; color: #0f172a; text-align: right;">${event.sport}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #64748b;">Category:</td>
            <td style="padding: 8px 0; font-weight: bold; color: #0f172a; text-align: right;">${registration.category}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #64748b;">Dates:</td>
            <td style="padding: 8px 0; font-weight: bold; color: #0f172a; text-align: right;">${event.startDate} to ${event.endDate}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #64748b;">Venue:</td>
            <td style="padding: 8px 0; font-weight: bold; color: #0f172a; text-align: right;">${event.venue}, ${event.city}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #64748b;">Payment Txn:</td>
            <td style="padding: 8px 0; font-family: monospace; color: #16a34a; font-weight: bold; text-align: right;">${registration.paymentTxnId}</td>
          </tr>
        </table>

        <div style="background: #f1f5f9; padding: 14px; border-radius: 8px; font-size: 12px; color: #475569; margin-top: 20px;">
          <strong>Important Instructions:</strong>
          <ul style="margin: 6px 0 0 0; padding-left: 20px; line-height: 1.5;">
            <li>Report at least 45 minutes prior to first match.</li>
            <li>Carry valid photo ID proof along with this digital pass.</li>
            <li>Non-marking shoes are mandatory for indoor synthetic courts.</li>
          </ul>
        </div>
      </div>

      <div style="background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 16px 24px; font-size: 12px; color: #94a3b8; text-align: center;">
        Sent via Spardha Sports Platform • Empowering athletes across India.
      </div>
    </div>
  `;

  return sendGmailMessage({
    to: registration.athleteEmail,
    subject,
    bodyHtml,
  });
};

/**
 * Send tournament announcement / broadcast email to registered athletes via Gmail
 */
export const sendBroadcastToAthletes = async ({
  recipients,
  eventTitle,
  subject,
  message,
  organizerName,
}: {
  recipients: string[];
  eventTitle: string;
  subject: string;
  message: string;
  organizerName: string;
}): Promise<{ success: boolean; sentCount: number; errors: string[] }> => {
  const uniqueEmails = Array.from(new Set(recipients.filter(Boolean)));
  let sentCount = 0;
  const errors: string[] = [];

  for (const email of uniqueEmails) {
    const formattedHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px;">
        <h3 style="color: #4f46e5; margin-top: 0;">Update from ${organizerName}</h3>
        <h2 style="font-size: 18px; color: #0f172a; margin: 8px 0 16px 0;">${eventTitle}</h2>
        <div style="font-size: 14px; line-height: 1.6; color: #334155; white-space: pre-wrap; background: #f8fafc; padding: 16px; border-radius: 8px;">
          ${message}
        </div>
        <p style="font-size: 12px; color: #94a3b8; margin-top: 24px; border-top: 1px solid #e2e8f0; padding-top: 12px;">
          You received this message because you are registered for ${eventTitle} on Spardha.
        </p>
      </div>
    `;

    const res = await sendGmailMessage({
      to: email,
      subject: `[${eventTitle}] ${subject}`,
      bodyHtml: formattedHtml,
      bodyText: message,
    });

    if (res.success) {
      sentCount++;
    } else {
      errors.push(`Failed for ${email}: ${res.error}`);
    }
  }

  return {
    success: sentCount > 0,
    sentCount,
    errors,
  };
};
