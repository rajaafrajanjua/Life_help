const nodemailer = require('nodemailer');

const CURRENT_CONSENT_VERSION = 'website-entry-v2';
const LEGACY_CONSENT_VERSION = 'website-entry-v1';

function readField(value, limit) {
  return typeof value === 'string' && value.length <= limit && !/[\r\n]/.test(value)
    ? value.trim()
    : '';
}

const htmlEntities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

function renderLeadEmail(fields) {
  const rows = fields.map(([label, value]) => {
    const safeValue = value.replace(/[&<>"']/g, character => htmlEntities[character]);
    const color = label === 'Email' ? '#1a8c8c' : '#0d1f3c';
    return `
      <tr>
        <th scope="row" style="text-align:left;padding:10px 12px 10px 0;border-bottom:1px solid #f0ede8;color:#6b6b70;font-size:13px;font-weight:400;width:40%;">${label}</th>
        <td style="padding:10px 0;border-bottom:1px solid #f0ede8;color:${color};font-size:14px;font-weight:600;overflow-wrap:anywhere;word-break:break-word;">${safeValue}</td>
      </tr>`;
  }).join('');

  return `
    <div style="font-family:Arial,sans-serif;max-width:580px;margin:0 auto;background:#f8f9fb;border-radius:12px;overflow:hidden;">
      <div style="background:#0d1f3c;background:linear-gradient(135deg,#0d1f3c,#1a3560);padding:28px 24px;">
        <h1 style="color:#fff;font-size:20px;margin:0 0 4px;">New Website Inquiry Received</h1>
        <p style="color:#c8d3e4;font-size:13px;margin:0;">All Generations Life Brokers LLC</p>
      </div>
      <div style="padding:20px 24px;background:#fff;">
        <table aria-label="Website inquiry details" style="width:100%;border-collapse:collapse;table-layout:fixed;">
          ${rows}
        </table>
      </div>
      <div style="padding:16px 24px;text-align:center;">
        <p style="margin:0;font-size:11px;color:#6b6b70;">
          All Generations Life Brokers LLC · 20 Towne Drive, PMB 339, Bluffton SC 29910<br>
          Filing ID# 220404-1051096 · policycove@gmail.com
        </p>
      </div>
    </div>`;
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (req.headers['content-type']?.split(';')[0].trim() !== 'application/json') {
    return res.status(415).json({ error: 'Expected JSON' });
  }

  const body = req.body ?? {};
  const isLegacy = body.consentVersion === LEGACY_CONSENT_VERSION && body.phoneConsent === undefined;
  const isCurrent = body.consentVersion === CURRENT_CONSENT_VERSION && typeof body.phoneConsent === 'boolean';
  const firstName = readField(body.firstName, 80);
  const lastName = readField(body.lastName, 80);
  const email = readField(body.email, 254);
  const phone = readField(body.phone, 30);
  const phoneDigits = phone.replace(/\D/g, '');
  if (!firstName || !lastName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    || !/^\+?[\d(). -]+$/.test(phone) || phoneDigits.length < 10 || phoneDigits.length > 15
    || typeof body.smsConsent !== 'boolean' || typeof body.emailConsent !== 'boolean'
    || !(isLegacy || isCurrent)) {
    return res.status(400).json({ error: 'Invalid submission' });
  }

  if (body.website) return res.status(400).json({ error: 'Invalid submission' });

  const { GMAIL_USER, GMAIL_APP_PASS } = process.env;
  const notificationEmail = process.env.LEAD_NOTIFICATION_EMAIL?.trim() || GMAIL_USER;
  if (!GMAIL_USER || !GMAIL_APP_PASS) {
    console.error('Lead email delivery is missing Gmail configuration');
    return res.status(503).json({ error: 'Email delivery unavailable' });
  }

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
      auth: { user: GMAIL_USER, pass: GMAIL_APP_PASS },
    });
    const fields = [
      ['Name', `${firstName} ${lastName}`],
      ['Phone', phone],
      ['Email', email],
      ['Telephone call permission', isLegacy ? 'Not requested' : body.phoneConsent ? 'Yes' : 'No'],
      ['Text permission', body.smsConsent ? 'Yes' : 'No'],
      ['Follow-up email permission', body.emailConsent ? 'Yes' : 'No'],
      ['Submitted (UTC)', new Date().toISOString()],
      ['Consent disclosure', body.consentVersion],
    ];
    const result = await transporter.sendMail({
      from: { name: 'All Generations Life Brokers LLC', address: GMAIL_USER },
      to: notificationEmail,
      subject: 'New Policy Cove website inquiry',
      text: fields.map(([label, value]) => `${label}: ${value}`).join('\n'),
      html: renderLeadEmail(fields),
    });
    if (!result.accepted.length) return res.status(502).json({ error: 'Email not accepted' });
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Lead email delivery failed', {
      code: error.code,
      responseCode: error.responseCode,
    });
    return res.status(502).json({ error: 'Email delivery failed' });
  }
};
