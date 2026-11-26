import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import nodemailer from 'nodemailer';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Secure server-side document submission, validation, backup & SMTP email dispatch middleware
function createSubmissionHandler(envVars: Record<string, string>) {
  return (req: any, res: any) => {
    if (req.method !== 'POST') {
      res.statusCode = 405;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ success: false, error: 'Method Not Allowed' }));
      return;
    }

    const chunks: Buffer[] = [];
    let totalBytes = 0;
    const maxBodyBytes = 145 * 1024 * 1024; // Up to 10 files x 10MB + base64 overhead

    req.on('data', (chunk: Buffer) => {
      totalBytes += chunk.length;
      if (totalBytes <= maxBodyBytes) {
        chunks.push(chunk);
      }
    });

    req.on('end', async () => {
      res.setHeader('Content-Type', 'application/json');

      if (totalBytes > maxBodyBytes) {
        res.statusCode = 413;
        res.end(
          JSON.stringify({
            success: false,
            error: 'Total submission payload exceeds allowed size limit.',
          })
        );
        return;
      }

      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        const data = raw ? JSON.parse(raw) : {};

        // 1. Validate Applicant Details on the server
        const applicant = data.applicant || {};
        const fullName = typeof applicant.fullName === 'string' ? applicant.fullName.trim() : '';
        const email = typeof applicant.email === 'string' ? applicant.email.trim() : '';
        const phone = typeof applicant.phone === 'string' ? applicant.phone.trim() : '';

        if (fullName.length < 2) {
          res.statusCode = 400;
          res.end(JSON.stringify({ success: false, error: 'Please enter your full name.' }));
          return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        if (!emailRegex.test(email)) {
          res.statusCode = 400;
          res.end(JSON.stringify({ success: false, error: 'Please enter a valid email address.' }));
          return;
        }

        const phoneDigits = phone.replace(/\D/g, '');
        const phoneFormatRegex = /^[+]?[\d\s\-()]{7,20}$/;
        if (!phoneFormatRegex.test(phone) || phoneDigits.length < 7 || phoneDigits.length > 15) {
          res.statusCode = 400;
          res.end(JSON.stringify({ success: false, error: 'Please enter a valid phone number.' }));
          return;
        }

        // 2. Validate Uploaded Files on the server
        const files = Array.isArray(data.files) ? data.files : [];

        if (files.length === 0) {
          res.statusCode = 400;
          res.end(
            JSON.stringify({
              success: false,
              error: 'Please upload at least one completed document.',
            })
          );
          return;
        }

        if (files.length > 10) {
          res.statusCode = 400;
          res.end(
            JSON.stringify({
              success: false,
              error: 'Maximum 10 files allowed per submission.',
            })
          );
          return;
        }

        const allowedExts = new Set(['PDF', 'DOCX', 'JPG', 'JPEG', 'PNG']);
        const maxSingleFileBytes = 10 * 1024 * 1024;
        const processedAttachments: Array<{
          name: string;
          safeName: string;
          size: string;
          sizeBytes: number;
          extension: string;
          buffer: Buffer;
        }> = [];

        for (const f of files) {
          const origName = path.basename(String(f.name || 'document'));
          const extFromName = origName.includes('.')
            ? origName.split('.').pop()?.toUpperCase() || ''
            : '';
          const ext = (extFromName || String(f.extension || '')).toUpperCase();

          if (!allowedExts.has(ext)) {
            res.statusCode = 400;
            res.end(
              JSON.stringify({
                success: false,
                error: `Unsupported file format for "${origName}". Accepted formats: PDF, DOCX, JPG, PNG.`,
              })
            );
            return;
          }

          if (typeof f.contentBase64 !== 'string' || f.contentBase64.length === 0) {
            res.statusCode = 400;
            res.end(
              JSON.stringify({
                success: false,
                error: `Missing file content for "${origName}".`,
              })
            );
            return;
          }

          const cleanBase64 = f.contentBase64.includes(',')
            ? f.contentBase64.split(',')[1]
            : f.contentBase64;
          const fileBuffer = Buffer.from(cleanBase64, 'base64');

          if (fileBuffer.length === 0 || fileBuffer.length > maxSingleFileBytes) {
            res.statusCode = 400;
            res.end(
              JSON.stringify({
                success: false,
                error: `"${origName}" exceeds the 10 MB file size limit or is empty.`,
              })
            );
            return;
          }

          const safeName = origName.replace(/[^a-zA-Z0-9._-]/g, '_');
          processedAttachments.push({
            name: origName,
            safeName,
            size: String(f.size || `${Math.round(fileBuffer.length / 1024)} KB`),
            sizeBytes: fileBuffer.length,
            extension: ext,
            buffer: fileBuffer,
          });
        }

        // 3. Read Server-Only Environment Variables (Never exposed to frontend or logged)
        const recipientEmail = (
          process.env.OFFICIAL_RECIPIENT_EMAIL ||
          envVars.OFFICIAL_RECIPIENT_EMAIL ||
          ''
        ).trim();
        const smtpHost = (process.env.SMTP_HOST || envVars.SMTP_HOST || '').trim();
        const smtpPort = Number(process.env.SMTP_PORT || envVars.SMTP_PORT || 587);
        const smtpUser = (process.env.SMTP_USER || envVars.SMTP_USER || '').trim();
        const smtpPass = process.env.SMTP_PASS || envVars.SMTP_PASS || '';

        if (!recipientEmail || !smtpHost || !smtpUser || !smtpPass) {
          res.statusCode = 503;
          res.end(
            JSON.stringify({
              success: false,
              error:
                'Email delivery service is not configured on the server. Please contact Polymed SACCO support.',
            })
          );
          return;
        }

        // 4. Persist secure server-side backup before dispatch
        const submissionId = `SUB-${Date.now()}`;
        const timestamp = new Date().toISOString();
        const backupDir = path.join(os.tmpdir(), 'polymed-sacco-submissions', submissionId);
        fs.mkdirSync(backupDir, { recursive: true });

        const manifest = {
          submissionId,
          timestamp,
          applicant: { fullName, email, phone },
          files: processedAttachments.map((a) => ({
            name: a.name,
            size: a.size,
            sizeBytes: a.sizeBytes,
            extension: a.extension,
          })),
        };
        fs.writeFileSync(
          path.join(backupDir, 'manifest.json'),
          JSON.stringify(manifest, null, 2),
          'utf8'
        );
        for (const att of processedAttachments) {
          fs.writeFileSync(path.join(backupDir, att.safeName), att.buffer);
        }

        // 5. Dispatch emails via Nodemailer
        const transporter = nodemailer.createTransport({
          host: smtpHost,
          port: smtpPort,
          secure: smtpPort === 465,
          auth: {
            user: smtpUser,
            pass: smtpPass,
          },
        });

        const emailAttachments = processedAttachments.map((a) => ({
          filename: a.name,
          content: a.buffer,
        }));

        // Email to Official Polymed SACCO Recipient
        await transporter.sendMail({
          from: `"Polymed SACCO Document Portal" <${smtpUser}>`,
          to: recipientEmail,
          replyTo: email,
          subject: `New Document Submission – ${fullName}`,
          text: [
            'New Completed Document Submission Received',
            '',
            `Applicant Full Name: ${fullName}`,
            `Applicant Email: ${email}`,
            `Applicant Phone: ${phone}`,
            `Submitted At: ${timestamp}`,
            '',
            `Attached Documents (${processedAttachments.length}):`,
            ...processedAttachments.map((a) => `- ${a.name} (${a.size})`),
          ].join('\n'),
          html: `
            <div style="font-family: Arial, sans-serif; color: #071B35; line-height: 1.6;">
              <h2 style="color: #00B1F0; margin-bottom: 12px;">New Document Submission Received</h2>
              <p>A member has submitted completed documents via the Polymed SACCO Downloads portal.</p>
              <table style="border-collapse: collapse; margin: 16px 0; width: 100%; max-width: 560px;">
                <tr><td style="padding: 6px 10px; font-weight: bold; border: 1px solid #e2e8f0;">Full Name</td><td style="padding: 6px 10px; border: 1px solid #e2e8f0;">${escapeHtml(fullName)}</td></tr>
                <tr><td style="padding: 6px 10px; font-weight: bold; border: 1px solid #e2e8f0;">Email Address</td><td style="padding: 6px 10px; border: 1px solid #e2e8f0;">${escapeHtml(email)}</td></tr>
                <tr><td style="padding: 6px 10px; font-weight: bold; border: 1px solid #e2e8f0;">Phone Number</td><td style="padding: 6px 10px; border: 1px solid #e2e8f0;">${escapeHtml(phone)}</td></tr>
                <tr><td style="padding: 6px 10px; font-weight: bold; border: 1px solid #e2e8f0;">Submitted At</td><td style="padding: 6px 10px; border: 1px solid #e2e8f0;">${escapeHtml(timestamp)}</td></tr>
              </table>
              <h3 style="margin-bottom: 8px;">Attached Files (${processedAttachments.length}):</h3>
              <ul>
                ${processedAttachments
                  .map((a) => `<li>${escapeHtml(a.name)} (${escapeHtml(a.size)})</li>`)
                  .join('')}
              </ul>
            </div>
          `,
          attachments: emailAttachments,
        });

        // Confirmation Email to Applicant
        await transporter.sendMail({
          from: `"Polymed SACCO" <${smtpUser}>`,
          to: email,
          subject: 'Polymed SACCO – Document Submission Confirmation',
          text: [
            `Dear ${fullName},`,
            '',
            'Thank you for submitting your completed documents to Polymed SACCO.',
            'We have received the following documents:',
            ...processedAttachments.map((a) => `- ${a.name} (${a.size})`),
            '',
            'Our team will review your submission and contact you if any further information is required.',
            '',
            'Regards,',
            'Polymed SACCO Member Services',
          ].join('\n'),
          html: `
            <div style="font-family: Arial, sans-serif; color: #071B35; line-height: 1.6;">
              <h2 style="color: #00B1F0;">Document Submission Confirmation</h2>
              <p>Dear ${escapeHtml(fullName)},</p>
              <p>Thank you for submitting your completed documents to Polymed SACCO. We confirm receipt of the following files:</p>
              <ul>
                ${processedAttachments
                  .map((a) => `<li>${escapeHtml(a.name)} (${escapeHtml(a.size)})</li>`)
                  .join('')}
              </ul>
              <p>Our team will review your submission and reach out if any additional details are required.</p>
              <p style="margin-top: 16px;">Regards,<br/><strong>Polymed SACCO Member Services</strong></p>
            </div>
          `,
        });

        console.log('[Polymed SACCO Document Submission API]', {
          submissionId,
          timestamp,
          filesCount: processedAttachments.length,
          status: 'Delivered',
        });

        res.statusCode = 200;
        res.end(
          JSON.stringify({
            success: true,
            message: 'Application Submitted Successfully!',
          })
        );
      } catch (err) {
        console.error('[Polymed SACCO Document Submission API] Delivery error:', (err as Error)?.message || 'Unknown error');
        res.statusCode = 502;
        res.end(
          JSON.stringify({
            success: false,
            error: 'Email delivery failed. Your application could not be sent right now. Please try again later.',
          })
        );
      }
    });
  };
}

// Server-side Contact Us message validation, backup & SMTP dispatch middleware
function createContactHandler(envVars: Record<string, string>) {
  return (req: any, res: any) => {
    if (req.method !== 'POST') {
      res.statusCode = 405;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ success: false, error: 'Method Not Allowed' }));
      return;
    }

    const chunks: Buffer[] = [];
    let totalBytes = 0;
    const maxBodyBytes = 1024 * 1024; // 1 MB limit for text enquiries

    req.on('data', (chunk: Buffer) => {
      totalBytes += chunk.length;
      if (totalBytes <= maxBodyBytes) {
        chunks.push(chunk);
      }
    });

    req.on('end', async () => {
      res.setHeader('Content-Type', 'application/json');

      if (totalBytes > maxBodyBytes) {
        res.statusCode = 413;
        res.end(JSON.stringify({ success: false, error: 'Message payload too large.' }));
        return;
      }

      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        const data = raw ? JSON.parse(raw) : {};

        const fullName = typeof data.fullName === 'string' ? data.fullName.trim() : '';
        const email = typeof data.email === 'string' ? data.email.trim() : '';
        const phone = typeof data.phone === 'string' ? data.phone.trim() : '';
        const subject = typeof data.subject === 'string' ? data.subject.trim() : '';
        const message = typeof data.message === 'string' ? data.message.trim() : '';

        if (fullName.length < 2) {
          res.statusCode = 400;
          res.end(JSON.stringify({ success: false, error: 'Please enter your full name.' }));
          return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        if (!emailRegex.test(email)) {
          res.statusCode = 400;
          res.end(JSON.stringify({ success: false, error: 'Please enter a valid email address.' }));
          return;
        }

        const phoneDigits = phone.replace(/\D/g, '');
        const phoneFormatRegex = /^[+]?[\d\s\-()]{7,20}$/;
        if (!phoneFormatRegex.test(phone) || phoneDigits.length < 7 || phoneDigits.length > 15) {
          res.statusCode = 400;
          res.end(JSON.stringify({ success: false, error: 'Please enter a valid phone number.' }));
          return;
        }

        if (subject.length < 2) {
          res.statusCode = 400;
          res.end(JSON.stringify({ success: false, error: 'Please enter a subject.' }));
          return;
        }

        if (message.length < 5) {
          res.statusCode = 400;
          res.end(JSON.stringify({ success: false, error: 'Please enter your message.' }));
          return;
        }

        const recipientEmail = (
          process.env.OFFICIAL_RECIPIENT_EMAIL ||
          envVars.OFFICIAL_RECIPIENT_EMAIL ||
          ''
        ).trim();
        const smtpHost = (process.env.SMTP_HOST || envVars.SMTP_HOST || '').trim();
        const smtpPort = Number(process.env.SMTP_PORT || envVars.SMTP_PORT || 587);
        const smtpUser = (process.env.SMTP_USER || envVars.SMTP_USER || '').trim();
        const smtpPass = process.env.SMTP_PASS || envVars.SMTP_PASS || '';

        if (!recipientEmail || !smtpHost || !smtpUser || !smtpPass) {
          res.statusCode = 503;
          res.end(
            JSON.stringify({
              success: false,
              error:
                'Email delivery service is not configured on the server. Please reach us directly via phone or email.',
            })
          );
          return;
        }

        const enquiryId = `ENQ-${Date.now()}`;
        const timestamp = new Date().toISOString();
        const backupDir = path.join(os.tmpdir(), 'polymed-sacco-enquiries');
        fs.mkdirSync(backupDir, { recursive: true });
        fs.writeFileSync(
          path.join(backupDir, `${enquiryId}.json`),
          JSON.stringify({ enquiryId, timestamp, fullName, email, phone, subject, message }, null, 2),
          'utf8'
        );

        const transporter = nodemailer.createTransport({
          host: smtpHost,
          port: smtpPort,
          secure: smtpPort === 465,
          auth: {
            user: smtpUser,
            pass: smtpPass,
          },
        });

        await transporter.sendMail({
          from: `"Polymed SACCO Contact Portal" <${smtpUser}>`,
          to: recipientEmail,
          replyTo: email,
          subject: `Contact Enquiry: ${subject} – ${fullName}`,
          text: [
            'New Contact Enquiry Received',
            '',
            `Reference: ${enquiryId}`,
            `Full Name: ${fullName}`,
            `Email Address: ${email}`,
            `Phone Number: ${phone}`,
            `Subject: ${subject}`,
            `Submitted At: ${timestamp}`,
            '',
            'Message:',
            message,
          ].join('\n'),
          html: `
            <div style="font-family: Arial, sans-serif; color: #071B35; line-height: 1.6;">
              <h2 style="color: #00B1F0; margin-bottom: 12px;">New Contact Enquiry Received</h2>
              <table style="border-collapse: collapse; margin: 16px 0; width: 100%; max-width: 560px;">
                <tr><td style="padding: 6px 10px; font-weight: bold; border: 1px solid #e2e8f0;">Full Name</td><td style="padding: 6px 10px; border: 1px solid #e2e8f0;">${escapeHtml(fullName)}</td></tr>
                <tr><td style="padding: 6px 10px; font-weight: bold; border: 1px solid #e2e8f0;">Email Address</td><td style="padding: 6px 10px; border: 1px solid #e2e8f0;">${escapeHtml(email)}</td></tr>
                <tr><td style="padding: 6px 10px; font-weight: bold; border: 1px solid #e2e8f0;">Phone Number</td><td style="padding: 6px 10px; border: 1px solid #e2e8f0;">${escapeHtml(phone)}</td></tr>
                <tr><td style="padding: 6px 10px; font-weight: bold; border: 1px solid #e2e8f0;">Subject</td><td style="padding: 6px 10px; border: 1px solid #e2e8f0;">${escapeHtml(subject)}</td></tr>
              </table>
              <h3 style="margin-bottom: 6px;">Message:</h3>
              <p style="white-space: pre-line; background: #f8fafc; padding: 12px; border: 1px solid #e2e8f0; border-radius: 6px;">${escapeHtml(message)}</p>
            </div>
          `,
        });

        await transporter.sendMail({
          from: `"Polymed SACCO" <${smtpUser}>`,
          to: email,
          subject: 'Polymed SACCO – We Received Your Message',
          text: [
            `Dear ${fullName},`,
            '',
            'Thank you for contacting Polymed SACCO.',
            `We have received your enquiry regarding "${subject}" and our Member Relations team will respond shortly.`,
            '',
            'Regards,',
            'Polymed SACCO Member Services',
          ].join('\n'),
          html: `
            <div style="font-family: Arial, sans-serif; color: #071B35; line-height: 1.6;">
              <h2 style="color: #00B1F0;">Thank You for Contacting Polymed SACCO</h2>
              <p>Dear ${escapeHtml(fullName)},</p>
              <p>We have received your message regarding <strong>${escapeHtml(subject)}</strong>. Our Member Relations team will get back to you promptly.</p>
              <p style="margin-top: 16px;">Regards,<br/><strong>Polymed SACCO Member Services</strong></p>
            </div>
          `,
        });

        res.statusCode = 200;
        res.end(
          JSON.stringify({
            success: true,
            enquiryId,
            message: 'Your message has been sent successfully.',
          })
        );
      } catch (err) {
        console.error('[Polymed SACCO Contact API] Delivery error:', (err as Error)?.message || 'Unknown error');
        res.statusCode = 502;
        res.end(
          JSON.stringify({
            success: false,
            error: 'Message delivery failed. Please try again later or reach us directly via phone or email.',
          })
        );
      }
    });
  };
}

// Server-side Careers Application validation, file persistence, idempotency & optional SMTP dispatch middleware
function createCareersApplicationHandler(envVars: Record<string, string>) {
  const careersRootDir = path.join(os.tmpdir(), 'polymed-sacco-careers');
  const idempotencyFilePath = path.join(careersRootDir, 'idempotency.json');
  const idempotencyMap = new Map<string, { applicationId: string; timestamp: string }>();
  const inFlightMap = new Map<string, Promise<{ applicationId: string; timestamp: string }>>();

  // Hydrate previously persisted idempotency records if available
  try {
    if (fs.existsSync(idempotencyFilePath)) {
      const parsed = JSON.parse(fs.readFileSync(idempotencyFilePath, 'utf8'));
      if (parsed && typeof parsed === 'object') {
        for (const [token, record] of Object.entries(parsed)) {
          if (
            record &&
            typeof record === 'object' &&
            typeof (record as any).applicationId === 'string' &&
            typeof (record as any).timestamp === 'string'
          ) {
            idempotencyMap.set(token, {
              applicationId: (record as any).applicationId,
              timestamp: (record as any).timestamp,
            });
          }
        }
      }
    }
  } catch {
    // Ignore corrupted cache file on startup
  }

  const persistIdempotencyRecord = (
    token: string,
    record: { applicationId: string; timestamp: string }
  ) => {
    idempotencyMap.set(token, record);
    try {
      fs.mkdirSync(careersRootDir, { recursive: true });
      const serialized: Record<string, { applicationId: string; timestamp: string }> = {};
      for (const [k, v] of idempotencyMap.entries()) {
        serialized[k] = v;
      }
      fs.writeFileSync(idempotencyFilePath, JSON.stringify(serialized, null, 2), 'utf8');
    } catch {
      // Non-fatal if disk cache write fails
    }
  };

  return (req: any, res: any) => {
    if (req.method !== 'POST') {
      res.statusCode = 405;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ success: false, error: 'Method Not Allowed' }));
      return;
    }

    const chunks: Buffer[] = [];
    let totalBytes = 0;
    const maxBodyBytes = 145 * 1024 * 1024; // Up to 10 files x 10MB + base64 overhead

    req.on('data', (chunk: Buffer) => {
      totalBytes += chunk.length;
      if (totalBytes <= maxBodyBytes) {
        chunks.push(chunk);
      }
    });

    req.on('end', async () => {
      res.setHeader('Content-Type', 'application/json');

      if (totalBytes > maxBodyBytes) {
        res.statusCode = 413;
        res.end(
          JSON.stringify({
            success: false,
            error: 'Total application payload exceeds the allowed size limit.',
          })
        );
        return;
      }

      let data: any;
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        data = raw ? JSON.parse(raw) : {};
      } catch {
        res.statusCode = 400;
        res.end(
          JSON.stringify({
            success: false,
            error: 'Invalid application request payload.',
          })
        );
        return;
      }

      // 0. Idempotency check (prevent duplicate applications on retries or concurrent clicks)
      const rawToken = typeof data.submissionToken === 'string' ? data.submissionToken.trim() : '';
      const submissionToken =
        rawToken && /^[a-zA-Z0-9_-]{8,128}$/.test(rawToken) ? rawToken : '';

      if (submissionToken) {
        const existingRecord = idempotencyMap.get(submissionToken);
        if (existingRecord) {
          const existingDir = path.join(careersRootDir, existingRecord.applicationId);
          if (fs.existsSync(existingDir)) {
            res.statusCode = 200;
            res.end(
              JSON.stringify({
                success: true,
                applicationId: existingRecord.applicationId,
                timestamp: existingRecord.timestamp,
                message: 'Application Submitted Successfully!',
              })
            );
            return;
          }
          idempotencyMap.delete(submissionToken);
        }

        const pendingPromise = inFlightMap.get(submissionToken);
        if (pendingPromise) {
          try {
            const resolved = await pendingPromise;
            res.statusCode = 200;
            res.end(
              JSON.stringify({
                success: true,
                applicationId: resolved.applicationId,
                timestamp: resolved.timestamp,
                message: 'Application Submitted Successfully!',
              })
            );
            return;
          } catch (err) {
            res.statusCode = 500;
            res.end(
              JSON.stringify({
                success: false,
                error:
                  (err as Error)?.message ||
                  'Unable to submit your application right now. Please try again.',
              })
            );
            return;
          }
        }
      }

      // 1. Validate Applicant Details on the server
      const applicant = data.applicant || {};
      const fullName = typeof applicant.fullName === 'string' ? applicant.fullName.trim() : '';
      const email = typeof applicant.email === 'string' ? applicant.email.trim() : '';
      const phone = typeof applicant.phone === 'string' ? applicant.phone.trim() : '';
      const department =
        typeof applicant.department === 'string' ? applicant.department.trim() : '';
      const preferredLocation =
        typeof applicant.preferredLocation === 'string'
          ? applicant.preferredLocation.trim()
          : '';
      const vacancyTitle =
        typeof applicant.vacancyTitle === 'string' ? applicant.vacancyTitle.trim() : '';

      if (fullName.length < 2) {
        res.statusCode = 400;
        res.end(JSON.stringify({ success: false, error: 'Please enter your full name.' }));
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      if (!emailRegex.test(email)) {
        res.statusCode = 400;
        res.end(JSON.stringify({ success: false, error: 'Please enter a valid email address.' }));
        return;
      }

      const phoneDigits = phone.replace(/\D/g, '');
      const phoneFormatRegex = /^[+]?[\d\s\-()]{7,20}$/;
      if (!phoneFormatRegex.test(phone) || phoneDigits.length < 7 || phoneDigits.length > 15) {
        res.statusCode = 400;
        res.end(JSON.stringify({ success: false, error: 'Please enter a valid phone number.' }));
        return;
      }

      if (!department || department.length > 120) {
        res.statusCode = 400;
        res.end(JSON.stringify({ success: false, error: 'Please select a department.' }));
        return;
      }

      if (!preferredLocation || preferredLocation.length > 120) {
        res.statusCode = 400;
        res.end(JSON.stringify({ success: false, error: 'Please select a preferred location.' }));
        return;
      }

      // 2. Validate Uploaded CV and Supporting Documents
      const files = Array.isArray(data.files) ? data.files : [];

      if (files.length === 0) {
        res.statusCode = 400;
        res.end(
          JSON.stringify({
            success: false,
            error: 'Please attach your CV and supporting documents to submit your application.',
          })
        );
        return;
      }

      if (files.length > 10) {
        res.statusCode = 400;
        res.end(
          JSON.stringify({
            success: false,
            error: 'Maximum 10 files allowed per application.',
          })
        );
        return;
      }

      const allowedExts = new Set(['PDF', 'DOCX', 'JPG', 'JPEG', 'PNG']);
      const maxSingleFileBytes = 10 * 1024 * 1024;
      const processedAttachments: Array<{
        name: string;
        safeName: string;
        size: string;
        sizeBytes: number;
        extension: string;
        buffer: Buffer;
      }> = [];

      for (const f of files) {
        const origName = path.basename(String(f?.name || 'document'));
        const extFromName = origName.includes('.')
          ? origName.split('.').pop()?.toUpperCase() || ''
          : '';
        const ext = (extFromName || String(f?.extension || '')).toUpperCase();

        if (!allowedExts.has(ext)) {
          res.statusCode = 400;
          res.end(
            JSON.stringify({
              success: false,
              error: `Unsupported file format for "${origName}". Accepted formats: PDF, DOCX, JPG, PNG.`,
            })
          );
          return;
        }

        if (typeof f?.contentBase64 !== 'string' || f.contentBase64.length === 0) {
          res.statusCode = 400;
          res.end(
            JSON.stringify({
              success: false,
              error: `Missing file content for "${origName}".`,
            })
          );
          return;
        }

        const cleanBase64 = f.contentBase64.includes(',')
          ? f.contentBase64.split(',')[1]
          : f.contentBase64;
        const fileBuffer = Buffer.from(cleanBase64, 'base64');

        if (fileBuffer.length === 0 || fileBuffer.length > maxSingleFileBytes) {
          res.statusCode = 400;
          res.end(
            JSON.stringify({
              success: false,
              error: `"${origName}" exceeds the 10 MB file size limit or is empty.`,
            })
          );
          return;
        }

        const baseSafeName = origName.replace(/[^a-zA-Z0-9._-]/g, '_');
        const uniqueSafeName = `${processedAttachments.length + 1}_${baseSafeName}`;
        processedAttachments.push({
          name: origName,
          safeName: uniqueSafeName,
          size: String(f.size || `${Math.max(1, Math.round(fileBuffer.length / 1024))} KB`),
          sizeBytes: fileBuffer.length,
          extension: ext,
          buffer: fileBuffer,
        });
      }

      const processApplication = async (): Promise<{
        applicationId: string;
        timestamp: string;
      }> => {
        const applicationId = `APP-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
        const timestamp = new Date().toISOString();
        const applicationDir = path.join(careersRootDir, applicationId);
        fs.mkdirSync(applicationDir, { recursive: true });

        const manifest = {
          applicationId,
          submissionToken: submissionToken || undefined,
          timestamp,
          applicant: {
            fullName,
            email,
            phone,
            department,
            preferredLocation,
            ...(vacancyTitle ? { vacancyTitle } : {}),
          },
          files: processedAttachments.map((a) => ({
            name: a.name,
            storedAs: a.safeName,
            size: a.size,
            sizeBytes: a.sizeBytes,
            extension: a.extension,
          })),
        };

        fs.writeFileSync(
          path.join(applicationDir, 'manifest.json'),
          JSON.stringify(manifest, null, 2),
          'utf8'
        );

        for (const att of processedAttachments) {
          fs.writeFileSync(path.join(applicationDir, att.safeName), att.buffer);
        }

        // Optional email dispatch when SMTP credentials are configured on server
        const recipientEmail = (
          process.env.OFFICIAL_RECIPIENT_EMAIL ||
          envVars.OFFICIAL_RECIPIENT_EMAIL ||
          ''
        ).trim();
        const smtpHost = (process.env.SMTP_HOST || envVars.SMTP_HOST || '').trim();
        const smtpPort = Number(process.env.SMTP_PORT || envVars.SMTP_PORT || 587);
        const smtpUser = (process.env.SMTP_USER || envVars.SMTP_USER || '').trim();
        const smtpPass = process.env.SMTP_PASS || envVars.SMTP_PASS || '';

        if (recipientEmail && smtpHost && smtpUser && smtpPass) {
          try {
            const transporter = nodemailer.createTransport({
              host: smtpHost,
              port: smtpPort,
              secure: smtpPort === 465,
              auth: { user: smtpUser, pass: smtpPass },
              connectionTimeout: 4000,
              greetingTimeout: 4000,
              socketTimeout: 5000,
            });

            const emailAttachments = processedAttachments.map((a) => ({
              filename: a.name,
              content: a.buffer,
            }));

            await transporter.sendMail({
              from: `"Polymed SACCO Careers Portal" <${smtpUser}>`,
              to: recipientEmail,
              replyTo: email,
              subject: `New Careers Application: ${fullName} (${department})`,
              text: [
                'New Careers Application Received',
                '',
                `Reference: ${applicationId}`,
                `Full Name: ${fullName}`,
                `Email Address: ${email}`,
                `Phone Number: ${phone}`,
                `Department of Interest: ${department}`,
                `Preferred Location: ${preferredLocation}`,
                ...(vacancyTitle ? [`Vacancy Applied For: ${vacancyTitle}`] : []),
                `Submitted At: ${timestamp}`,
                '',
                `Attached Documents (${processedAttachments.length}):`,
                ...processedAttachments.map((a) => `- ${a.name} (${a.size})`),
              ].join('\n'),
              html: `
                <div style="font-family: Arial, sans-serif; color: #071B35; line-height: 1.6;">
                  <h2 style="color: #00B1F0; margin-bottom: 12px;">New Careers Application Received</h2>
                  <table style="border-collapse: collapse; margin: 16px 0; width: 100%; max-width: 560px;">
                    <tr><td style="padding: 6px 10px; font-weight: bold; border: 1px solid #e2e8f0;">Reference</td><td style="padding: 6px 10px; border: 1px solid #e2e8f0;">${escapeHtml(applicationId)}</td></tr>
                    <tr><td style="padding: 6px 10px; font-weight: bold; border: 1px solid #e2e8f0;">Full Name</td><td style="padding: 6px 10px; border: 1px solid #e2e8f0;">${escapeHtml(fullName)}</td></tr>
                    <tr><td style="padding: 6px 10px; font-weight: bold; border: 1px solid #e2e8f0;">Email Address</td><td style="padding: 6px 10px; border: 1px solid #e2e8f0;">${escapeHtml(email)}</td></tr>
                    <tr><td style="padding: 6px 10px; font-weight: bold; border: 1px solid #e2e8f0;">Phone Number</td><td style="padding: 6px 10px; border: 1px solid #e2e8f0;">${escapeHtml(phone)}</td></tr>
                    <tr><td style="padding: 6px 10px; font-weight: bold; border: 1px solid #e2e8f0;">Department</td><td style="padding: 6px 10px; border: 1px solid #e2e8f0;">${escapeHtml(department)}</td></tr>
                    <tr><td style="padding: 6px 10px; font-weight: bold; border: 1px solid #e2e8f0;">Preferred Location</td><td style="padding: 6px 10px; border: 1px solid #e2e8f0;">${escapeHtml(preferredLocation)}</td></tr>
                    ${vacancyTitle ? `<tr><td style="padding: 6px 10px; font-weight: bold; border: 1px solid #e2e8f0;">Vacancy</td><td style="padding: 6px 10px; border: 1px solid #e2e8f0;">${escapeHtml(vacancyTitle)}</td></tr>` : ''}
                    <tr><td style="padding: 6px 10px; font-weight: bold; border: 1px solid #e2e8f0;">Submitted At</td><td style="padding: 6px 10px; border: 1px solid #e2e8f0;">${escapeHtml(timestamp)}</td></tr>
                  </table>
                  <h3 style="margin-bottom: 8px;">Attached Files (${processedAttachments.length}):</h3>
                  <ul>
                    ${processedAttachments
                      .map((a) => `<li>${escapeHtml(a.name)} (${escapeHtml(a.size)})</li>`)
                      .join('')}
                  </ul>
                </div>
              `,
              attachments: emailAttachments,
            });

            await transporter.sendMail({
              from: `"Polymed SACCO" <${smtpUser}>`,
              to: email,
              subject: 'Polymed SACCO – Application Received',
              text: [
                `Dear ${fullName},`,
                '',
                'Thank you for your interest in joining Polymed SACCO.',
                'We have received your application and supporting documents. Your details will be kept on record, and we will contact you if a suitable opportunity becomes available.',
                '',
                `Reference: ${applicationId}`,
                '',
                'Regards,',
                'Polymed SACCO Human Resources',
              ].join('\n'),
            });
          } catch (emailErr) {
            console.warn(
              '[Polymed SACCO Careers API] Application saved to disk; optional SMTP dispatch failed:',
              (emailErr as Error)?.message || 'Unknown SMTP error'
            );
          }
        }

        if (submissionToken) {
          persistIdempotencyRecord(submissionToken, { applicationId, timestamp });
        }

        console.log('[Polymed SACCO Careers API]', {
          applicationId,
          timestamp,
          department,
          preferredLocation,
          filesCount: processedAttachments.length,
          status: 'Saved',
        });

        return { applicationId, timestamp };
      };

      const promise = processApplication();
      if (submissionToken) {
        inFlightMap.set(submissionToken, promise);
      }

      try {
        const result = await promise;
        res.statusCode = 200;
        res.end(
          JSON.stringify({
            success: true,
            applicationId: result.applicationId,
            timestamp: result.timestamp,
            message: 'Application Submitted Successfully!',
          })
        );
      } catch (err) {
        console.error(
          '[Polymed SACCO Careers API] Submission error:',
          (err as Error)?.message || 'Unknown error'
        );
        res.statusCode = 500;
        res.end(
          JSON.stringify({
            success: false,
            error:
              'We could not save your application right now. Your details have been kept—please try again.',
          })
        );
      } finally {
        if (submissionToken) {
          inFlightMap.delete(submissionToken);
        }
      }
    });
  };
}

// Server-side Membership Application validation, atomic per-year PMS-MEM-YYYY-0001 sequence allocation, and persistence
function createMembershipApplicationHandler(envVars: Record<string, string>) {
  const membershipRootDir = path.join(os.tmpdir(), 'polymed-sacco-membership');
  const sequencesFilePath = path.join(membershipRootDir, 'sequences.json');
  const idempotencyFilePath = path.join(membershipRootDir, 'idempotency.json');

  type SavedMembershipRecord = {
    referenceNo: string;
    submittedAt: string;
  };

  const idempotencyMap = new Map<string, SavedMembershipRecord>();
  const inFlightMap = new Map<string, Promise<SavedMembershipRecord>>();
  let sequenceLock: Promise<void> = Promise.resolve();

  const runExclusive = <T>(task: () => Promise<T>): Promise<T> => {
    const next = sequenceLock.then(task, task);
    sequenceLock = next.then(
      () => undefined,
      () => undefined
    );
    return next;
  };

  // Hydrate previously persisted idempotency records if available
  try {
    if (fs.existsSync(idempotencyFilePath)) {
      const parsed = JSON.parse(fs.readFileSync(idempotencyFilePath, 'utf8'));
      if (parsed && typeof parsed === 'object') {
        for (const [token, record] of Object.entries(parsed)) {
          if (
            record &&
            typeof record === 'object' &&
            typeof (record as any).referenceNo === 'string' &&
            typeof (record as any).submittedAt === 'string'
          ) {
            idempotencyMap.set(token, {
              referenceNo: (record as any).referenceNo,
              submittedAt: (record as any).submittedAt,
            });
          }
        }
      }
    }
  } catch {
    // Ignore corrupted cache file on startup
  }

  const readSequences = (): Record<string, number> => {
    try {
      if (fs.existsSync(sequencesFilePath)) {
        const parsed = JSON.parse(fs.readFileSync(sequencesFilePath, 'utf8'));
        if (parsed && typeof parsed === 'object') {
          const clean: Record<string, number> = {};
          for (const [yr, val] of Object.entries(parsed)) {
            if (/^\d{4}$/.test(yr) && typeof val === 'number' && Number.isInteger(val) && val >= 0) {
              clean[yr] = val;
            }
          }
          return clean;
        }
      }
    } catch {
      // Fallback to folder scan below
    }
    return {};
  };

  const getMaxExistingSeqForYear = (year: string): number => {
    let maxSeq = 0;
    try {
      if (!fs.existsSync(membershipRootDir)) return 0;
      const entries = fs.readdirSync(membershipRootDir, { withFileTypes: true });
      const prefix = `PMS-MEM-${year}-`;
      for (const entry of entries) {
        if (entry.isDirectory() && entry.name.startsWith(prefix)) {
          const suffix = entry.name.slice(prefix.length);
          if (/^\d+$/.test(suffix)) {
            const num = Number.parseInt(suffix, 10);
            if (Number.isFinite(num) && num > maxSeq) {
              maxSeq = num;
            }
          }
        }
      }
    } catch {
      // Ignore scan error
    }
    return maxSeq;
  };

  const writeFileAtomic = (targetPath: string, content: string | Buffer) => {
    const tmpPath = `${targetPath}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmpPath, content);
    fs.renameSync(tmpPath, targetPath);
  };

  const persistIdempotencyRecord = (token: string, record: SavedMembershipRecord) => {
    idempotencyMap.set(token, record);
    const serialized: Record<string, SavedMembershipRecord> = {};
    for (const [k, v] of idempotencyMap.entries()) {
      serialized[k] = v;
    }
    writeFileAtomic(idempotencyFilePath, JSON.stringify(serialized, null, 2));
  };

  const decodeDataUrl = (dataUrl: unknown): { buffer: Buffer; ext: string } | null => {
    if (typeof dataUrl !== 'string' || !dataUrl.trim()) return null;
    const match = /^data:([^;]+);base64,(.+)$/i.exec(dataUrl.trim());
    if (!match) return null;
    const mime = match[1].toLowerCase();
    const ext = mime.includes('png')
      ? 'png'
      : mime.includes('pdf')
      ? 'pdf'
      : mime.includes('webp')
      ? 'webp'
      : 'jpg';
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0) return null;
    return { buffer, ext };
  };

  return (req: any, res: any) => {
    if (req.method !== 'POST') {
      res.statusCode = 405;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ success: false, error: 'Method Not Allowed' }));
      return;
    }

    const chunks: Buffer[] = [];
    let totalBytes = 0;
    const maxBodyBytes = 60 * 1024 * 1024;

    req.on('data', (chunk: Buffer) => {
      totalBytes += chunk.length;
      if (totalBytes <= maxBodyBytes) {
        chunks.push(chunk);
      }
    });

    req.on('end', async () => {
      res.setHeader('Content-Type', 'application/json');

      if (totalBytes > maxBodyBytes) {
        res.statusCode = 413;
        res.end(
          JSON.stringify({
            success: false,
            error: 'Application submission exceeds the allowed size limit.',
          })
        );
        return;
      }

      let data: any;
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        data = raw ? JSON.parse(raw) : {};
      } catch {
        res.statusCode = 400;
        res.end(
          JSON.stringify({
            success: false,
            error: 'Invalid membership application payload.',
          })
        );
        return;
      }

      const rawToken = typeof data.submissionToken === 'string' ? data.submissionToken.trim() : '';
      const submissionToken =
        rawToken && /^[a-zA-Z0-9_-]{8,128}$/.test(rawToken) ? rawToken : '';

      if (submissionToken) {
        const existingRecord = idempotencyMap.get(submissionToken);
        if (existingRecord) {
          const existingDir = path.join(membershipRootDir, existingRecord.referenceNo);
          if (fs.existsSync(existingDir)) {
            res.statusCode = 200;
            res.end(
              JSON.stringify({
                success: true,
                referenceNo: existingRecord.referenceNo,
                submittedAt: existingRecord.submittedAt,
              })
            );
            return;
          }
          idempotencyMap.delete(submissionToken);
        }

        const pendingPromise = inFlightMap.get(submissionToken);
        if (pendingPromise) {
          try {
            const resolved = await pendingPromise;
            res.statusCode = 200;
            res.end(
              JSON.stringify({
                success: true,
                referenceNo: resolved.referenceNo,
                submittedAt: resolved.submittedAt,
              })
            );
            return;
          } catch (err) {
            res.statusCode = 500;
            res.end(
              JSON.stringify({
                success: false,
                error:
                  (err as Error)?.message ||
                  'We could not save your membership application. Please try again.',
              })
            );
            return;
          }
        }
      }

      const application = data.application;
      if (!application || typeof application !== 'object') {
        res.statusCode = 400;
        res.end(
          JSON.stringify({
            success: false,
            error: 'Membership application details are required.',
          })
        );
        return;
      }

      const str = (val: unknown) => (typeof val === 'string' ? val.trim() : '');

      if (
        !str(application.title) ||
        !str(application.firstNames) ||
        !str(application.surname) ||
        !str(application.gender) ||
        !str(application.dateOfBirth) ||
        !str(application.maritalStatus)
      ) {
        res.statusCode = 400;
        res.end(
          JSON.stringify({
            success: false,
            error: 'Please complete all required personal details before submitting.',
          })
        );
        return;
      }

      if (
        !str(application.physicalAddress) ||
        !str(application.townCity) ||
        !str(application.mobileNumber) ||
        !str(application.district) ||
        !str(application.country)
      ) {
        res.statusCode = 400;
        res.end(
          JSON.stringify({
            success: false,
            error: 'Please complete all required contact details before submitting.',
          })
        );
        return;
      }

      if (
        !str(application.nextOfKinFirstName) ||
        !str(application.nextOfKinSurname) ||
        !str(application.nextOfKinRelationship) ||
        !str(application.nextOfKinTelephone)
      ) {
        res.statusCode = 400;
        res.end(
          JSON.stringify({
            success: false,
            error: 'Please complete all required Next of Kin details before submitting.',
          })
        );
        return;
      }

      if (application.declarationAccepted !== true) {
        res.statusCode = 400;
        res.end(
          JSON.stringify({
            success: false,
            error: 'You must agree to the declaration before submitting.',
          })
        );
        return;
      }

      const frontDoc = application.nationalIdFront;
      const backDoc = application.nationalIdBack;
      const livePhoto = application.liveFacePhoto;
      const signature = application.signatureDataUrl;

      if (
        !frontDoc ||
        !str(frontDoc.previewUrl) ||
        !backDoc ||
        !str(backDoc.previewUrl) ||
        !str(livePhoto) ||
        !str(signature)
      ) {
        res.statusCode = 400;
        res.end(
          JSON.stringify({
            success: false,
            error: 'Please upload all required documents and provide your signature.',
          })
        );
        return;
      }

      const saveMembershipApplication = (): Promise<SavedMembershipRecord> =>
        runExclusive(async () => {
          // Double-check idempotency inside lock in case a concurrent duplicate waited behind lock
          if (submissionToken) {
            const existingInsideLock = idempotencyMap.get(submissionToken);
            if (existingInsideLock) {
              const existingDir = path.join(membershipRootDir, existingInsideLock.referenceNo);
              if (fs.existsSync(existingDir)) {
                return existingInsideLock;
              }
            }
          }

          fs.mkdirSync(membershipRootDir, { recursive: true });

          const submittedDateObj = new Date();
          const year = String(submittedDateObj.getFullYear());
          const submittedAt = submittedDateObj.toISOString();

          const sequences = readSequences();
          const storedYearSeq = sequences[year] ?? 0;
          const folderMaxSeq = getMaxExistingSeqForYear(year);
          let nextSeq = Math.max(storedYearSeq, folderMaxSeq) + 1;
          let referenceNo = `PMS-MEM-${year}-${String(nextSeq).padStart(4, '0')}`;
          let applicationDir = path.join(membershipRootDir, referenceNo);

          // Guarantee uniqueness if an unexpected directory already exists
          while (fs.existsSync(applicationDir)) {
            nextSeq += 1;
            referenceNo = `PMS-MEM-${year}-${String(nextSeq).padStart(4, '0')}`;
            applicationDir = path.join(membershipRootDir, referenceNo);
          }

          fs.mkdirSync(applicationDir, { recursive: false });

          try {
            const attachmentsSummary: Record<string, string> = {};

            const decodedFront = decodeDataUrl(frontDoc.previewUrl);
            if (decodedFront) {
              const frontFileName = `national_id_front.${decodedFront.ext}`;
              fs.writeFileSync(path.join(applicationDir, frontFileName), decodedFront.buffer);
              attachmentsSummary.nationalIdFront = frontFileName;
            }

            const decodedBack = decodeDataUrl(backDoc.previewUrl);
            if (decodedBack) {
              const backFileName = `national_id_back.${decodedBack.ext}`;
              fs.writeFileSync(path.join(applicationDir, backFileName), decodedBack.buffer);
              attachmentsSummary.nationalIdBack = backFileName;
            }

            const decodedFace = decodeDataUrl(livePhoto);
            if (decodedFace) {
              const faceFileName = `live_face_photo.${decodedFace.ext}`;
              fs.writeFileSync(path.join(applicationDir, faceFileName), decodedFace.buffer);
              attachmentsSummary.liveFacePhoto = faceFileName;
            }

            const decodedSignature = decodeDataUrl(signature);
            if (decodedSignature) {
              const sigFileName = `signature.${decodedSignature.ext}`;
              fs.writeFileSync(path.join(applicationDir, sigFileName), decodedSignature.buffer);
              attachmentsSummary.signature = sigFileName;
            }

            const sanitizedRecord = {
              referenceNo,
              submittedAt,
              submissionToken: submissionToken || undefined,
              personalDetails: {
                title: str(application.title),
                firstNames: str(application.firstNames),
                surname: str(application.surname),
                otherNames: str(application.otherNames),
                gender: str(application.gender),
                dateOfBirth: str(application.dateOfBirth),
                maritalStatus: str(application.maritalStatus),
                nationalityType: str(application.nationalityType),
                otherNationality: str(application.otherNationality),
              },
              contactDetails: {
                physicalAddress: str(application.physicalAddress),
                townCity: str(application.townCity),
                mobileNumber: str(application.mobileNumber),
                emailAddress: str(application.emailAddress),
                village: str(application.village),
                traditionalAuthority: str(application.traditionalAuthority),
                district: str(application.district),
                country: str(application.country),
              },
              employmentDetails: {
                employmentStatus: str(application.employmentStatus),
                employmentType: str(application.employmentType),
                designation: str(application.designation),
                employerName: str(application.employerName),
                employerAddress: str(application.employerAddress),
                employerTel: str(application.employerTel),
                employerBusiness: str(application.employerBusiness),
                employmentNo: str(application.employmentNo),
                employmentStartDate: str(application.employmentStartDate),
                currency: str(application.currency),
                grossSalary: str(application.grossSalary),
                sourceOfFunds: str(application.sourceOfFunds),
                typeOfBusiness: str(application.typeOfBusiness),
                netMonthlyIncome: str(application.netMonthlyIncome),
              },
              membershipAndNextOfKin: {
                accountType: str(application.accountType),
                nextOfKinFirstName: str(application.nextOfKinFirstName),
                nextOfKinSurname: str(application.nextOfKinSurname),
                nextOfKinOccupation: str(application.nextOfKinOccupation),
                nextOfKinRelationship: str(application.nextOfKinRelationship),
                nextOfKinTelephone: str(application.nextOfKinTelephone),
                beneficiaries: Array.isArray(application.beneficiaries)
                  ? application.beneficiaries
                  : [],
              },
              attachments: {
                nationalIdFrontName: str(frontDoc.name),
                nationalIdBackName: str(backDoc.name),
                storedFiles: attachmentsSummary,
              },
              declarationAccepted: true,
            };

            writeFileAtomic(
              path.join(applicationDir, 'application.json'),
              JSON.stringify(sanitizedRecord, null, 2)
            );

            sequences[year] = nextSeq;
            writeFileAtomic(sequencesFilePath, JSON.stringify(sequences, null, 2));

            const savedResult: SavedMembershipRecord = { referenceNo, submittedAt };
            if (submissionToken) {
              persistIdempotencyRecord(submissionToken, savedResult);
            }

            console.log('[Polymed SACCO Membership API]', {
              referenceNo,
              submittedAt,
              accountType: sanitizedRecord.membershipAndNextOfKin.accountType,
              status: 'Saved',
            });

            return savedResult;
          } catch (writeErr) {
            // Roll back partial folder if write failed so unused sequence number is not leaked
            try {
              fs.rmSync(applicationDir, { recursive: true, force: true });
            } catch {
              // Ignore cleanup error
            }
            throw writeErr;
          }
        });

      const promise = saveMembershipApplication();
      if (submissionToken) {
        inFlightMap.set(submissionToken, promise);
      }

      try {
        const result = await promise;

        // Optional notification email if SMTP credentials are configured on server
        const recipientEmail = (
          process.env.OFFICIAL_RECIPIENT_EMAIL ||
          envVars.OFFICIAL_RECIPIENT_EMAIL ||
          ''
        ).trim();
        const smtpHost = (process.env.SMTP_HOST || envVars.SMTP_HOST || '').trim();
        const smtpPort = Number(process.env.SMTP_PORT || envVars.SMTP_PORT || 587);
        const smtpUser = (process.env.SMTP_USER || envVars.SMTP_USER || '').trim();
        const smtpPass = process.env.SMTP_PASS || envVars.SMTP_PASS || '';

        if (recipientEmail && smtpHost && smtpUser && smtpPass) {
          try {
            const transporter = nodemailer.createTransport({
              host: smtpHost,
              port: smtpPort,
              secure: smtpPort === 465,
              auth: { user: smtpUser, pass: smtpPass },
              connectionTimeout: 4000,
              greetingTimeout: 4000,
              socketTimeout: 5000,
            });
            await transporter.sendMail({
              from: `"Polymed SACCO Membership Portal" <${smtpUser}>`,
              to: recipientEmail,
              subject: `New Membership Application: ${result.referenceNo}`,
              text: `A new membership application (${result.referenceNo}) was submitted at ${result.submittedAt} by ${str(application.firstNames)} ${str(application.surname)}.`,
            });
          } catch {
            // Saved on disk; email is optional
          }
        }

        res.statusCode = 200;
        res.end(
          JSON.stringify({
            success: true,
            referenceNo: result.referenceNo,
            submittedAt: result.submittedAt,
          })
        );
      } catch (err) {
        console.error(
          '[Polymed SACCO Membership API] Submission error:',
          (err as Error)?.message || 'Unknown error'
        );
        res.statusCode = 500;
        res.end(
          JSON.stringify({
            success: false,
            error:
              'We could not save your membership application right now. Your details have been kept—please try again.',
          })
        );
      } finally {
        if (submissionToken) {
          inFlightMap.delete(submissionToken);
        }
      }
    });
  };
}

// Server-side Loan Application validation, atomic per-year PMS-LOAN-YYYY-XXXX sequence allocation, and persistence
function createLoanApplicationHandler(envVars: Record<string, string>) {
  const loanRootDir = path.join(os.tmpdir(), 'polymed-sacco-loan');
  const sequencesFilePath = path.join(loanRootDir, 'sequences.json');
  const idempotencyFilePath = path.join(loanRootDir, 'idempotency.json');

  type SavedLoanRecord = {
    referenceNo: string;
    submittedAt: string;
  };

  const idempotencyMap = new Map<string, SavedLoanRecord>();
  const inFlightMap = new Map<string, Promise<SavedLoanRecord>>();
  let sequenceLock: Promise<void> = Promise.resolve();

  const runExclusive = <T>(task: () => Promise<T>): Promise<T> => {
    const next = sequenceLock.then(task, task);
    sequenceLock = next.then(
      () => undefined,
      () => undefined
    );
    return next;
  };

  try {
    if (fs.existsSync(idempotencyFilePath)) {
      const parsed = JSON.parse(fs.readFileSync(idempotencyFilePath, 'utf8'));
      if (parsed && typeof parsed === 'object') {
        for (const [token, record] of Object.entries(parsed)) {
          if (
            record &&
            typeof record === 'object' &&
            typeof (record as any).referenceNo === 'string' &&
            typeof (record as any).submittedAt === 'string'
          ) {
            idempotencyMap.set(token, {
              referenceNo: (record as any).referenceNo,
              submittedAt: (record as any).submittedAt,
            });
          }
        }
      }
    }
  } catch {
    // Ignore corrupted cache file on startup
  }

  const readSequences = (): Record<string, number> => {
    try {
      if (fs.existsSync(sequencesFilePath)) {
        const parsed = JSON.parse(fs.readFileSync(sequencesFilePath, 'utf8'));
        if (parsed && typeof parsed === 'object') {
          const clean: Record<string, number> = {};
          for (const [yr, val] of Object.entries(parsed)) {
            if (/^\d{4}$/.test(yr) && typeof val === 'number' && Number.isInteger(val) && val >= 0) {
              clean[yr] = val;
            }
          }
          return clean;
        }
      }
    } catch {
      // Fallback to folder scan below
    }
    return {};
  };

  const getMaxExistingSeqForYear = (year: string): number => {
    let maxSeq = 0;
    try {
      if (!fs.existsSync(loanRootDir)) return 0;
      const entries = fs.readdirSync(loanRootDir, { withFileTypes: true });
      const prefix = `PMS-LOAN-${year}-`;
      for (const entry of entries) {
        if (entry.isDirectory() && entry.name.startsWith(prefix)) {
          const suffix = entry.name.slice(prefix.length);
          if (/^\d+$/.test(suffix)) {
            const num = Number.parseInt(suffix, 10);
            if (Number.isFinite(num) && num > maxSeq) {
              maxSeq = num;
            }
          }
        }
      }
    } catch {
      // Ignore scan error
    }
    return maxSeq;
  };

  const writeFileAtomic = (targetPath: string, content: string | Buffer) => {
    const tmpPath = `${targetPath}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmpPath, content);
    fs.renameSync(tmpPath, targetPath);
  };

  const persistIdempotencyRecord = (token: string, record: SavedLoanRecord) => {
    idempotencyMap.set(token, record);
    const serialized: Record<string, SavedLoanRecord> = {};
    for (const [k, v] of idempotencyMap.entries()) {
      serialized[k] = v;
    }
    writeFileAtomic(idempotencyFilePath, JSON.stringify(serialized, null, 2));
  };

  const decodeDataUrl = (dataUrl: unknown): { buffer: Buffer; ext: string } | null => {
    if (typeof dataUrl !== 'string' || !dataUrl.trim()) return null;
    const match = /^data:([^;]+);base64,(.+)$/i.exec(dataUrl.trim());
    if (!match) return null;
    const mime = match[1].toLowerCase();
    const ext = mime.includes('png')
      ? 'png'
      : mime.includes('pdf')
      ? 'pdf'
      : mime.includes('webp')
      ? 'webp'
      : 'jpg';
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0) return null;
    return { buffer, ext };
  };

  return (req: any, res: any) => {
    if (req.method !== 'POST') {
      res.statusCode = 405;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ success: false, error: 'Method Not Allowed' }));
      return;
    }

    const chunks: Buffer[] = [];
    let totalBytes = 0;
    const maxBodyBytes = 75 * 1024 * 1024;

    req.on('data', (chunk: Buffer) => {
      totalBytes += chunk.length;
      if (totalBytes <= maxBodyBytes) {
        chunks.push(chunk);
      }
    });

    req.on('end', async () => {
      res.setHeader('Content-Type', 'application/json');

      if (totalBytes > maxBodyBytes) {
        res.statusCode = 413;
        res.end(
          JSON.stringify({
            success: false,
            error: 'Loan application submission exceeds the allowed size limit.',
          })
        );
        return;
      }

      let data: any;
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        data = raw ? JSON.parse(raw) : {};
      } catch {
        res.statusCode = 400;
        res.end(
          JSON.stringify({
            success: false,
            error: 'Invalid loan application payload.',
          })
        );
        return;
      }

      const rawToken = typeof data.submissionToken === 'string' ? data.submissionToken.trim() : '';
      const submissionToken =
        rawToken && /^[a-zA-Z0-9_-]{8,128}$/.test(rawToken) ? rawToken : '';

      if (submissionToken) {
        const existingRecord = idempotencyMap.get(submissionToken);
        if (existingRecord) {
          const existingDir = path.join(loanRootDir, existingRecord.referenceNo);
          if (fs.existsSync(existingDir)) {
            res.statusCode = 200;
            res.end(
              JSON.stringify({
                success: true,
                referenceNo: existingRecord.referenceNo,
                submittedAt: existingRecord.submittedAt,
              })
            );
            return;
          }
          idempotencyMap.delete(submissionToken);
        }

        const pendingPromise = inFlightMap.get(submissionToken);
        if (pendingPromise) {
          try {
            const resolved = await pendingPromise;
            res.statusCode = 200;
            res.end(
              JSON.stringify({
                success: true,
                referenceNo: resolved.referenceNo,
                submittedAt: resolved.submittedAt,
              })
            );
            return;
          } catch (err) {
            res.statusCode = 500;
            res.end(
              JSON.stringify({
                success: false,
                error:
                  (err as Error)?.message ||
                  'We could not save your loan application. Please try again.',
              })
            );
            return;
          }
        }
      }

      const application = data.application;
      if (!application || typeof application !== 'object') {
        res.statusCode = 400;
        res.end(
          JSON.stringify({
            success: false,
            error: 'Loan application details are required.',
          })
        );
        return;
      }

      const str = (val: unknown) => (typeof val === 'string' ? val.trim() : '');

      if (
        !str(application.title) ||
        !str(application.firstNames) ||
        !str(application.surname) ||
        !str(application.gender) ||
        !str(application.dateOfBirth) ||
        !str(application.maritalStatus)
      ) {
        res.statusCode = 400;
        res.end(
          JSON.stringify({
            success: false,
            error: 'Please complete all required applicant personal details before submitting.',
          })
        );
        return;
      }

      if (
        !str(application.physicalAddress) ||
        !str(application.townCity) ||
        !str(application.mobileNumber) ||
        !str(application.district) ||
        !str(application.country)
      ) {
        res.statusCode = 400;
        res.end(
          JSON.stringify({
            success: false,
            error: 'Please complete all required applicant contact details before submitting.',
          })
        );
        return;
      }

      const selectedLoanTypes = Array.isArray(application.selectedLoanTypes)
        ? application.selectedLoanTypes.filter((v: unknown) => typeof v === 'string' && v.trim())
        : [];
      if (selectedLoanTypes.length === 0) {
        res.statusCode = 400;
        res.end(
          JSON.stringify({
            success: false,
            error: 'Please select at least one Loan Type in Section A.',
          })
        );
        return;
      }

      const paymentOption = str(application.paymentOption);
      if (
        paymentOption !== 'BANK' &&
        paymentOption !== 'TNM Mpamba' &&
        paymentOption !== 'Airtel Money'
      ) {
        res.statusCode = 400;
        res.end(
          JSON.stringify({
            success: false,
            error: 'Please select a valid payment option (BANK, TNM Mpamba, or Airtel Money).',
          })
        );
        return;
      }

      if (paymentOption === 'BANK') {
        if (
          !str(application.bankName) ||
          !str(application.bankAccountNo) ||
          !str(application.bankBranch)
        ) {
          res.statusCode = 400;
          res.end(
            JSON.stringify({
              success: false,
              error: 'Please enter Name of Bank, Account No., and Branch.',
            })
          );
          return;
        }
      } else {
        const mobileNum = str(application.mobileMoneyNumber).replace(/\D/g, '');
        if (mobileNum.length < 7) {
          res.statusCode = 400;
          res.end(
            JSON.stringify({
              success: false,
              error: `Please enter a valid ${paymentOption} mobile number.`,
            })
          );
          return;
        }
      }

      const references = Array.isArray(application.references) ? application.references : [];
      if (references.length < 2) {
        res.statusCode = 400;
        res.end(
          JSON.stringify({
            success: false,
            error: 'Please provide at least two personal credit references.',
          })
        );
        return;
      }

      for (let i = 0; i < references.length; i++) {
        const ref = references[i] || {};
        if (!str(ref.fullName) || !str(ref.relationship) || !str(ref.telephone)) {
          res.statusCode = 400;
          res.end(
            JSON.stringify({
              success: false,
              error: `Please complete Full Name, Relationship, and Telephone Number for Reference ${i + 1}.`,
            })
          );
          return;
        }
      }

      const frontDoc = application.nationalIdFront;
      const backDoc = application.nationalIdBack;
      const livePhoto = application.liveFacePhoto;
      const payslipDoc = application.payslipDoc;
      const signature = application.signatureDataUrl;

      if (
        !frontDoc ||
        !str(frontDoc.previewUrl) ||
        !backDoc ||
        !str(backDoc.previewUrl) ||
        !str(livePhoto)
      ) {
        res.statusCode = 400;
        res.end(
          JSON.stringify({
            success: false,
            error: 'Please upload National ID (Front), National ID (Back), and Live Picture.',
          })
        );
        return;
      }

      if (application.declarationAccepted !== true) {
        res.statusCode = 400;
        res.end(
          JSON.stringify({
            success: false,
            error: 'You must agree to the loan declaration before submitting.',
          })
        );
        return;
      }

      if (!str(signature) || !str(application.signatureName) || !str(application.signatureDate)) {
        res.statusCode = 400;
        res.end(
          JSON.stringify({
            success: false,
            error: 'Please provide your signature, applicant name, and date.',
          })
        );
        return;
      }

      const saveLoanApplication = (): Promise<SavedLoanRecord> =>
        runExclusive(async () => {
          if (submissionToken) {
            const existingInsideLock = idempotencyMap.get(submissionToken);
            if (existingInsideLock) {
              const existingDir = path.join(loanRootDir, existingInsideLock.referenceNo);
              if (fs.existsSync(existingDir)) {
                return existingInsideLock;
              }
            }
          }

          fs.mkdirSync(loanRootDir, { recursive: true });

          const submittedDateObj = new Date();
          const year = String(submittedDateObj.getFullYear());
          const submittedAt = submittedDateObj.toISOString();

          const sequences = readSequences();
          const storedYearSeq = sequences[year] ?? 0;
          const folderMaxSeq = getMaxExistingSeqForYear(year);
          let nextSeq = Math.max(storedYearSeq, folderMaxSeq) + 1;
          let referenceNo = `PMS-LOAN-${year}-${String(nextSeq).padStart(4, '0')}`;
          let applicationDir = path.join(loanRootDir, referenceNo);

          while (fs.existsSync(applicationDir)) {
            nextSeq += 1;
            referenceNo = `PMS-LOAN-${year}-${String(nextSeq).padStart(4, '0')}`;
            applicationDir = path.join(loanRootDir, referenceNo);
          }

          fs.mkdirSync(applicationDir, { recursive: false });

          try {
            const attachmentsSummary: Record<string, string> = {};

            const decodedFront = decodeDataUrl(frontDoc.previewUrl);
            if (decodedFront) {
              const frontFileName = `national_id_front.${decodedFront.ext}`;
              fs.writeFileSync(path.join(applicationDir, frontFileName), decodedFront.buffer);
              attachmentsSummary.nationalIdFront = frontFileName;
            }

            const decodedBack = decodeDataUrl(backDoc.previewUrl);
            if (decodedBack) {
              const backFileName = `national_id_back.${decodedBack.ext}`;
              fs.writeFileSync(path.join(applicationDir, backFileName), decodedBack.buffer);
              attachmentsSummary.nationalIdBack = backFileName;
            }

            const decodedFace = decodeDataUrl(livePhoto);
            if (decodedFace) {
              const faceFileName = `live_picture.${decodedFace.ext}`;
              fs.writeFileSync(path.join(applicationDir, faceFileName), decodedFace.buffer);
              attachmentsSummary.liveFacePhoto = faceFileName;
            }

            if (payslipDoc && str(payslipDoc.previewUrl)) {
              const decodedPayslip = decodeDataUrl(payslipDoc.previewUrl);
              if (decodedPayslip) {
                const payslipFileName = `payslip.${decodedPayslip.ext}`;
                fs.writeFileSync(path.join(applicationDir, payslipFileName), decodedPayslip.buffer);
                attachmentsSummary.payslip = payslipFileName;
              }
            }

            const decodedSignature = decodeDataUrl(signature);
            if (decodedSignature) {
              const sigFileName = `signature.${decodedSignature.ext}`;
              fs.writeFileSync(path.join(applicationDir, sigFileName), decodedSignature.buffer);
              attachmentsSummary.signature = sigFileName;
            }

            const sanitizedRecord = {
              referenceNo,
              submittedAt,
              submissionToken: submissionToken || undefined,
              applicantInformation: {
                title: str(application.title),
                firstNames: str(application.firstNames),
                surname: str(application.surname),
                otherNames: str(application.otherNames),
                gender: str(application.gender),
                dateOfBirth: str(application.dateOfBirth),
                maritalStatus: str(application.maritalStatus),
                nationalityType: str(application.nationalityType),
                otherNationality: str(application.otherNationality),
                nationalIdNumber: str(application.nationalIdNumber),
                physicalAddress: str(application.physicalAddress),
                townCity: str(application.townCity),
                mobileNumber: str(application.mobileNumber),
                emailAddress: str(application.emailAddress),
                village: str(application.village),
                traditionalAuthority: str(application.traditionalAuthority),
                district: str(application.district),
                country: str(application.country),
              },
              employmentDetails: {
                employmentStatus: str(application.employmentStatus),
                employmentType: str(application.employmentType),
                designation: str(application.designation),
                employerName: str(application.employerName),
                employerAddress: str(application.employerAddress),
                employerTel: str(application.employerTel),
                employerBusiness: str(application.employerBusiness),
                employmentNo: str(application.employmentNo),
                employmentStartDate: str(application.employmentStartDate),
                currency: str(application.currency),
                grossSalary: str(application.grossSalary),
                sourceOfFunds: str(application.sourceOfFunds),
                typeOfBusiness: str(application.typeOfBusiness),
                netMonthlyIncome: str(application.netMonthlyIncome),
              },
              loanDetails: {
                selectedLoanTypes,
                saccoAccountDetails: {
                  shares: str(application.shares),
                  savings: str(application.savings),
                  fixedSavings: str(application.fixedSavings),
                  existingLoans: Array.isArray(application.existingLoans)
                    ? application.existingLoans
                    : [],
                },
                loanAppliedDetails: {
                  loanType: str(application.appliedLoanType),
                  loanAmount: str(application.appliedLoanAmount),
                  interestRate: str(application.interestRate),
                  period: str(application.period),
                  monthlyDeduction: str(application.monthlyDeduction),
                  paymentMode: str(application.paymentMode),
                  totalRepayment: str(application.totalRepayment),
                  maturityDate: str(application.maturityDate),
                },
                paymentOption: {
                  method: paymentOption,
                  bankName: paymentOption === 'BANK' ? str(application.bankName) : '',
                  bankAccountNo: paymentOption === 'BANK' ? str(application.bankAccountNo) : '',
                  bankBranch: paymentOption === 'BANK' ? str(application.bankBranch) : '',
                  mobileMoneyNumber:
                    paymentOption !== 'BANK' ? `+265${str(application.mobileMoneyNumber)}` : '',
                },
              },
              referencesAndCollateral: {
                references,
                collateral: Array.isArray(application.collateral) ? application.collateral : [],
              },
              attachments: {
                nationalIdFrontName: str(frontDoc.name),
                nationalIdBackName: str(backDoc.name),
                payslipName: payslipDoc ? str(payslipDoc.name) : '',
                storedFiles: attachmentsSummary,
              },
              declaration: {
                declarationAccepted: true,
                signatureName: str(application.signatureName),
                signatureDate: str(application.signatureDate),
              },
            };

            writeFileAtomic(
              path.join(applicationDir, 'application.json'),
              JSON.stringify(sanitizedRecord, null, 2)
            );

            sequences[year] = nextSeq;
            writeFileAtomic(sequencesFilePath, JSON.stringify(sequences, null, 2));

            const savedResult: SavedLoanRecord = { referenceNo, submittedAt };
            if (submissionToken) {
              persistIdempotencyRecord(submissionToken, savedResult);
            }

            console.log('[Polymed SACCO Loan API]', {
              referenceNo,
              submittedAt,
              selectedLoanTypes,
              paymentOption,
              status: 'Saved',
            });

            return savedResult;
          } catch (writeErr) {
            try {
              fs.rmSync(applicationDir, { recursive: true, force: true });
            } catch {
              // Ignore cleanup error
            }
            throw writeErr;
          }
        });

      const promise = saveLoanApplication();
      if (submissionToken) {
        inFlightMap.set(submissionToken, promise);
      }

      try {
        const result = await promise;

        const recipientEmail = (
          process.env.OFFICIAL_RECIPIENT_EMAIL ||
          envVars.OFFICIAL_RECIPIENT_EMAIL ||
          ''
        ).trim();
        const smtpHost = (process.env.SMTP_HOST || envVars.SMTP_HOST || '').trim();
        const smtpPort = Number(process.env.SMTP_PORT || envVars.SMTP_PORT || 587);
        const smtpUser = (process.env.SMTP_USER || envVars.SMTP_USER || '').trim();
        const smtpPass = process.env.SMTP_PASS || envVars.SMTP_PASS || '';

        if (recipientEmail && smtpHost && smtpUser && smtpPass) {
          try {
            const transporter = nodemailer.createTransport({
              host: smtpHost,
              port: smtpPort,
              secure: smtpPort === 465,
              auth: { user: smtpUser, pass: smtpPass },
              connectionTimeout: 4000,
              greetingTimeout: 4000,
              socketTimeout: 5000,
            });
            await transporter.sendMail({
              from: `"Polymed SACCO Loans Portal" <${smtpUser}>`,
              to: recipientEmail,
              subject: `New Loan Application: ${result.referenceNo}`,
              text: `A new loan application (${result.referenceNo}) was submitted at ${result.submittedAt} by ${str(application.firstNames)} ${str(application.surname)}.`,
            });
          } catch {
            // Saved on disk; email is optional
          }
        }

        res.statusCode = 200;
        res.end(
          JSON.stringify({
            success: true,
            referenceNo: result.referenceNo,
            submittedAt: result.submittedAt,
          })
        );
      } catch (err) {
        console.error(
          '[Polymed SACCO Loan API] Submission error:',
          (err as Error)?.message || 'Unknown error'
        );
        res.statusCode = 500;
        res.end(
          JSON.stringify({
            success: false,
            error:
              'We could not save your loan application right now. Your details have been kept—please try again.',
          })
        );
      } finally {
        if (submissionToken) {
          inFlightMap.delete(submissionToken);
        }
      }
    });
  };
}

// Server-side Mobile Banking Registration validation, atomic per-year PMS-MOB-YYYY-XXXX sequence allocation, and persistence
function createMobileBankingRegistrationHandler(envVars: Record<string, string>) {
  const mobRootDir = path.join(os.tmpdir(), 'polymed-sacco-mobile-banking');
  const sequencesFilePath = path.join(mobRootDir, 'sequences.json');
  const idempotencyFilePath = path.join(mobRootDir, 'idempotency.json');

  type SavedMobileBankingRecord = {
    referenceNo: string;
    submittedAt: string;
  };

  const idempotencyMap = new Map<string, SavedMobileBankingRecord>();
  const inFlightMap = new Map<string, Promise<SavedMobileBankingRecord>>();
  let sequenceLock: Promise<void> = Promise.resolve();

  const runExclusive = <T>(task: () => Promise<T>): Promise<T> => {
    const next = sequenceLock.then(task, task);
    sequenceLock = next.then(
      () => undefined,
      () => undefined
    );
    return next;
  };

  try {
    if (fs.existsSync(idempotencyFilePath)) {
      const parsed = JSON.parse(fs.readFileSync(idempotencyFilePath, 'utf8'));
      if (parsed && typeof parsed === 'object') {
        for (const [token, record] of Object.entries(parsed)) {
          if (
            record &&
            typeof record === 'object' &&
            typeof (record as any).referenceNo === 'string' &&
            typeof (record as any).submittedAt === 'string'
          ) {
            idempotencyMap.set(token, {
              referenceNo: (record as any).referenceNo,
              submittedAt: (record as any).submittedAt,
            });
          }
        }
      }
    }
  } catch {
    // Ignore corrupted cache file on startup
  }

  const readSequences = (): Record<string, number> => {
    try {
      if (fs.existsSync(sequencesFilePath)) {
        const parsed = JSON.parse(fs.readFileSync(sequencesFilePath, 'utf8'));
        if (parsed && typeof parsed === 'object') {
          const clean: Record<string, number> = {};
          for (const [yr, val] of Object.entries(parsed)) {
            if (/^\d{4}$/.test(yr) && typeof val === 'number' && Number.isInteger(val) && val >= 0) {
              clean[yr] = val;
            }
          }
          return clean;
        }
      }
    } catch {
      // Fallback to directory scan below
    }
    return {};
  };

  const getMaxExistingSeqForYear = (year: string): number => {
    let maxSeq = 0;
    try {
      if (!fs.existsSync(mobRootDir)) return 0;
      const entries = fs.readdirSync(mobRootDir, { withFileTypes: true });
      const prefix = `PMS-MOB-${year}-`;
      for (const entry of entries) {
        if (entry.isDirectory() && entry.name.startsWith(prefix)) {
          const suffix = entry.name.slice(prefix.length);
          if (/^\d+$/.test(suffix)) {
            const num = Number.parseInt(suffix, 10);
            if (Number.isFinite(num) && num > maxSeq) {
              maxSeq = num;
            }
          }
        }
      }
    } catch {
      // Ignore scan error
    }
    return maxSeq;
  };

  const writeFileAtomic = (targetPath: string, content: string | Buffer) => {
    const tmpPath = `${targetPath}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmpPath, content);
    fs.renameSync(tmpPath, targetPath);
  };

  const persistIdempotencyRecord = (token: string, record: SavedMobileBankingRecord) => {
    idempotencyMap.set(token, record);
    const serialized: Record<string, SavedMobileBankingRecord> = {};
    for (const [k, v] of idempotencyMap.entries()) {
      serialized[k] = v;
    }
    writeFileAtomic(idempotencyFilePath, JSON.stringify(serialized, null, 2));
  };

  const decodeDataUrl = (dataUrl: unknown): { buffer: Buffer; ext: string } | null => {
    if (typeof dataUrl !== 'string' || !dataUrl.trim()) return null;
    const match = /^data:([^;]+);base64,(.+)$/i.exec(dataUrl.trim());
    if (!match) return null;
    const mime = match[1].toLowerCase();
    const ext = mime.includes('png')
      ? 'png'
      : mime.includes('pdf')
      ? 'pdf'
      : mime.includes('webp')
      ? 'webp'
      : 'jpg';
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0) return null;
    return { buffer, ext };
  };

  const ALLOWED_TITLES = new Set(['Mr', 'Ms', 'Miss', 'Mrs']);
  const ALLOWED_SERVICES = new Set([
    'Balance enquiry for all savings products',
    'Balance enquiry for all loan products',
    'Funds transfer',
  ]);

  return (req: any, res: any) => {
    if (req.method !== 'POST') {
      res.statusCode = 405;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ success: false, error: 'Method Not Allowed' }));
      return;
    }

    const chunks: Buffer[] = [];
    let totalBytes = 0;
    const maxBodyBytes = 75 * 1024 * 1024;

    req.on('data', (chunk: Buffer) => {
      totalBytes += chunk.length;
      if (totalBytes <= maxBodyBytes) {
        chunks.push(chunk);
      }
    });

    req.on('end', async () => {
      res.setHeader('Content-Type', 'application/json');

      if (totalBytes > maxBodyBytes) {
        res.statusCode = 413;
        res.end(JSON.stringify({ success: false, error: 'Submitted payload exceeds size limit.' }));
        return;
      }

      let body: any;
      try {
        body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      } catch {
        res.statusCode = 400;
        res.end(JSON.stringify({ success: false, error: 'Invalid JSON request payload.' }));
        return;
      }

      const submissionToken =
        typeof body?.submissionToken === 'string' ? body.submissionToken.trim() : '';
      const reg = body?.registration;

      if (!reg || typeof reg !== 'object') {
        res.statusCode = 400;
        res.end(JSON.stringify({ success: false, error: 'Missing registration data.' }));
        return;
      }

      const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
      const title = str(reg.title);
      const firstName = str(reg.firstName);
      const surname = str(reg.surname);
      const idType = str(reg.idType);
      const idNumber = str(reg.idNumber);
      const cellDigits = str(reg.cell).replace(/\D/g, '');
      const email = str(reg.email);
      const physicalAddress = str(reg.physicalAddress);
      const selectedServices: string[] = Array.isArray(reg.selectedServices)
        ? reg.selectedServices.filter((s: unknown) => typeof s === 'string' && ALLOWED_SERVICES.has(s))
        : [];
      const termsAccepted = Boolean(reg.termsAccepted);

      const frontDoc = reg.nationalIdFront;
      const backDoc = reg.nationalIdBack;
      const decodedFront = decodeDataUrl(frontDoc?.previewUrl);
      const decodedBack = decodeDataUrl(backDoc?.previewUrl);
      const decodedFace = decodeDataUrl(reg.liveFacePhoto);
      const decodedSignature = decodeDataUrl(reg.signatureDataUrl);

      const validationErrors: string[] = [];
      if (!ALLOWED_TITLES.has(title)) validationErrors.push('Please select a valid title.');
      if (!firstName) validationErrors.push('First Name is required.');
      if (!surname) validationErrors.push('Surname is required.');
      if (idType !== 'National ID') validationErrors.push('ID Type must be National ID.');
      if (!idNumber) validationErrors.push('ID Number is required.');
      if (cellDigits.length < 7) validationErrors.push('A valid mobile phone number is required.');
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        validationErrors.push('A valid email address is required.');
      }
      if (!physicalAddress) validationErrors.push('Physical Address is required.');
      if (selectedServices.length === 0) {
        validationErrors.push('Please select at least one mobile banking service.');
      }
      if (!termsAccepted) {
        validationErrors.push('You must agree to the Terms of Use before submitting.');
      }
      if (!decodedFront || !decodedBack) {
        validationErrors.push('National ID front and back uploads are required.');
      }
      if (!decodedFace) {
        validationErrors.push('Live picture capture is required.');
      }
      if (!decodedSignature) {
        validationErrors.push('Electronic signature is required.');
      }

      if (validationErrors.length > 0) {
        res.statusCode = 400;
        res.end(JSON.stringify({ success: false, error: validationErrors[0] }));
        return;
      }

      if (submissionToken && idempotencyMap.has(submissionToken)) {
        const cached = idempotencyMap.get(submissionToken)!;
        res.statusCode = 200;
        res.end(
          JSON.stringify({
            success: true,
            referenceNo: cached.referenceNo,
            submittedAt: cached.submittedAt,
          })
        );
        return;
      }

      if (submissionToken && inFlightMap.has(submissionToken)) {
        try {
          const existing = await inFlightMap.get(submissionToken)!;
          res.statusCode = 200;
          res.end(
            JSON.stringify({
              success: true,
              referenceNo: existing.referenceNo,
              submittedAt: existing.submittedAt,
            })
          );
          return;
        } catch {
          // Allow fresh retry if in-flight promise failed
        }
      }

      const saveRegistration = () =>
        runExclusive(async (): Promise<SavedMobileBankingRecord> => {
          if (submissionToken && idempotencyMap.has(submissionToken)) {
            return idempotencyMap.get(submissionToken)!;
          }

          fs.mkdirSync(mobRootDir, { recursive: true });
          const now = new Date();
          const year = String(now.getFullYear());
          const submittedAt = now.toISOString();

          const sequences = readSequences();
          const currentMax = Math.max(sequences[year] || 0, getMaxExistingSeqForYear(year));
          let nextSeq = currentMax + 1;
          let referenceNo = `PMS-MOB-${year}-${String(nextSeq).padStart(4, '0')}`;
          let applicationDir = path.join(mobRootDir, referenceNo);

          while (fs.existsSync(applicationDir)) {
            nextSeq += 1;
            referenceNo = `PMS-MOB-${year}-${String(nextSeq).padStart(4, '0')}`;
            applicationDir = path.join(mobRootDir, referenceNo);
          }

          fs.mkdirSync(applicationDir, { recursive: false });

          try {
            const frontFileName = `national-id-front.${decodedFront!.ext}`;
            fs.writeFileSync(path.join(applicationDir, frontFileName), decodedFront!.buffer);

            const backFileName = `national-id-back.${decodedBack!.ext}`;
            fs.writeFileSync(path.join(applicationDir, backFileName), decodedBack!.buffer);

            const faceFileName = `live-face-photo.${decodedFace!.ext}`;
            fs.writeFileSync(path.join(applicationDir, faceFileName), decodedFace!.buffer);

            const signatureFileName = `signature.${decodedSignature!.ext}`;
            fs.writeFileSync(path.join(applicationDir, signatureFileName), decodedSignature!.buffer);

            const sanitizedRecord = {
              referenceNo,
              submittedAt,
              submissionToken: submissionToken || undefined,
              customerDetails: {
                title,
                firstName,
                surname,
                idType,
                idNumber,
                cell: `+265${cellDigits}`,
                email,
                physicalAddress,
              },
              selectedServices,
              declaration: {
                termsAccepted: true,
              },
              attachments: {
                nationalIdFrontName: str(frontDoc?.name),
                nationalIdBackName: str(backDoc?.name),
                signatureUploadedName: str(reg.signatureUploadedName),
                storedFiles: {
                  nationalIdFront: frontFileName,
                  nationalIdBack: backFileName,
                  liveFacePhoto: faceFileName,
                  signature: signatureFileName,
                },
              },
            };

            writeFileAtomic(
              path.join(applicationDir, 'registration.json'),
              JSON.stringify(sanitizedRecord, null, 2)
            );

            sequences[year] = nextSeq;
            writeFileAtomic(sequencesFilePath, JSON.stringify(sequences, null, 2));

            const savedResult: SavedMobileBankingRecord = { referenceNo, submittedAt };
            if (submissionToken) {
              persistIdempotencyRecord(submissionToken, savedResult);
            }

            console.log('[Polymed SACCO Mobile Banking API]', {
              referenceNo,
              submittedAt,
              selectedServices,
              status: 'Saved',
            });

            return savedResult;
          } catch (writeErr) {
            try {
              fs.rmSync(applicationDir, { recursive: true, force: true });
            } catch {
              // Ignore cleanup error
            }
            throw writeErr;
          }
        });

      const promise = saveRegistration();
      if (submissionToken) {
        inFlightMap.set(submissionToken, promise);
      }

      try {
        const result = await promise;

        const recipientEmail = (
          process.env.OFFICIAL_RECIPIENT_EMAIL ||
          envVars.OFFICIAL_RECIPIENT_EMAIL ||
          ''
        ).trim();
        const smtpHost = (process.env.SMTP_HOST || envVars.SMTP_HOST || '').trim();
        const smtpPort = Number(process.env.SMTP_PORT || envVars.SMTP_PORT || 587);
        const smtpUser = (process.env.SMTP_USER || envVars.SMTP_USER || '').trim();
        const smtpPass = process.env.SMTP_PASS || envVars.SMTP_PASS || '';

        if (recipientEmail && smtpHost && smtpUser && smtpPass) {
          try {
            const transporter = nodemailer.createTransport({
              host: smtpHost,
              port: smtpPort,
              secure: smtpPort === 465,
              auth: { user: smtpUser, pass: smtpPass },
              connectionTimeout: 4000,
              greetingTimeout: 4000,
              socketTimeout: 5000,
            });
            await transporter.sendMail({
              from: `"Polymed SACCO Mobile Banking" <${smtpUser}>`,
              to: recipientEmail,
              subject: `New Mobile Banking Registration: ${result.referenceNo}`,
              text: `A new mobile banking registration (${result.referenceNo}) was submitted at ${result.submittedAt} by ${firstName} ${surname}.`,
            });
          } catch {
            // Saved on disk; email is optional
          }
        }

        res.statusCode = 200;
        res.end(
          JSON.stringify({
            success: true,
            referenceNo: result.referenceNo,
            submittedAt: result.submittedAt,
          })
        );
      } catch (err) {
        console.error(
          '[Polymed SACCO Mobile Banking API] Submission error:',
          (err as Error)?.message || 'Unknown error'
        );
        res.statusCode = 500;
        res.end(
          JSON.stringify({
            success: false,
            error:
              'We could not save your mobile banking registration right now. Your details have been kept—please try again.',
          })
        );
      } finally {
        if (submissionToken) {
          inFlightMap.delete(submissionToken);
        }
      }
    });
  };
}

// Server-side Savings Withdrawal validation, atomic per-year PMS-SWD-YYYY-XXXX sequence allocation, and persistence
function createSavingsWithdrawalHandler(envVars: Record<string, string>) {
  const swdRootDir = path.join(os.tmpdir(), 'polymed-sacco-savings-withdrawal');
  const sequencesFilePath = path.join(swdRootDir, 'sequences.json');
  const idempotencyFilePath = path.join(swdRootDir, 'idempotency.json');

  type SavedWithdrawalRecord = {
    referenceNo: string;
    submittedAt: string;
  };

  const idempotencyMap = new Map<string, SavedWithdrawalRecord>();
  const inFlightMap = new Map<string, Promise<SavedWithdrawalRecord>>();
  let sequenceLock: Promise<void> = Promise.resolve();

  const runExclusive = <T>(task: () => Promise<T>): Promise<T> => {
    const next = sequenceLock.then(task, task);
    sequenceLock = next.then(
      () => undefined,
      () => undefined
    );
    return next;
  };

  try {
    if (fs.existsSync(idempotencyFilePath)) {
      const parsed = JSON.parse(fs.readFileSync(idempotencyFilePath, 'utf8'));
      if (parsed && typeof parsed === 'object') {
        for (const [token, record] of Object.entries(parsed)) {
          if (
            record &&
            typeof record === 'object' &&
            typeof (record as any).referenceNo === 'string' &&
            typeof (record as any).submittedAt === 'string'
          ) {
            idempotencyMap.set(token, {
              referenceNo: (record as any).referenceNo,
              submittedAt: (record as any).submittedAt,
            });
          }
        }
      }
    }
  } catch {
    // Ignore corrupted cache file on startup
  }

  const readSequences = (): Record<string, number> => {
    try {
      if (fs.existsSync(sequencesFilePath)) {
        const parsed = JSON.parse(fs.readFileSync(sequencesFilePath, 'utf8'));
        if (parsed && typeof parsed === 'object') {
          const clean: Record<string, number> = {};
          for (const [yr, val] of Object.entries(parsed)) {
            if (/^\d{4}$/.test(yr) && typeof val === 'number' && Number.isInteger(val) && val >= 0) {
              clean[yr] = val;
            }
          }
          return clean;
        }
      }
    } catch {
      // Fallback to directory scan below
    }
    return {};
  };

  const getMaxExistingSeqForYear = (year: string): number => {
    let maxSeq = 0;
    try {
      if (!fs.existsSync(swdRootDir)) return 0;
      const entries = fs.readdirSync(swdRootDir, { withFileTypes: true });
      const prefix = `PMS-SWD-${year}-`;
      for (const entry of entries) {
        if (entry.isDirectory() && entry.name.startsWith(prefix)) {
          const suffix = entry.name.slice(prefix.length);
          if (/^\d+$/.test(suffix)) {
            const num = Number.parseInt(suffix, 10);
            if (Number.isFinite(num) && num > maxSeq) {
              maxSeq = num;
            }
          }
        }
      }
    } catch {
      // Ignore scan error
    }
    return maxSeq;
  };

  const writeFileAtomic = (targetPath: string, content: string | Buffer) => {
    const tmpPath = `${targetPath}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmpPath, content);
    fs.renameSync(tmpPath, targetPath);
  };

  const persistIdempotencyRecord = (token: string, record: SavedWithdrawalRecord) => {
    idempotencyMap.set(token, record);
    const serialized: Record<string, SavedWithdrawalRecord> = {};
    for (const [k, v] of idempotencyMap.entries()) {
      serialized[k] = v;
    }
    writeFileAtomic(idempotencyFilePath, JSON.stringify(serialized, null, 2));
  };

  const decodeDataUrl = (dataUrl: unknown): { buffer: Buffer; ext: string } | null => {
    if (typeof dataUrl !== 'string' || !dataUrl.trim()) return null;
    const match = /^data:([^;]+);base64,(.+)$/i.exec(dataUrl.trim());
    if (!match) return null;
    const mime = match[1].toLowerCase();
    const ext = mime.includes('png')
      ? 'png'
      : mime.includes('pdf')
      ? 'pdf'
      : mime.includes('webp')
      ? 'webp'
      : 'jpg';
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0) return null;
    return { buffer, ext };
  };

  return (req: any, res: any) => {
    if (req.method !== 'POST') {
      res.statusCode = 405;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ success: false, error: 'Method Not Allowed' }));
      return;
    }

    const chunks: Buffer[] = [];
    let totalBytes = 0;
    const maxBodyBytes = 75 * 1024 * 1024;

    req.on('data', (chunk: Buffer) => {
      totalBytes += chunk.length;
      if (totalBytes <= maxBodyBytes) {
        chunks.push(chunk);
      }
    });

    req.on('end', async () => {
      res.setHeader('Content-Type', 'application/json');

      if (totalBytes > maxBodyBytes) {
        res.statusCode = 413;
        res.end(JSON.stringify({ success: false, error: 'Submitted payload exceeds size limit.' }));
        return;
      }

      let body: any;
      try {
        body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      } catch {
        res.statusCode = 400;
        res.end(JSON.stringify({ success: false, error: 'Invalid JSON request payload.' }));
        return;
      }

      const submissionToken =
        typeof body?.submissionToken === 'string' ? body.submissionToken.trim() : '';
      const wd = body?.withdrawal;

      if (!wd || typeof wd !== 'object') {
        res.statusCode = 400;
        res.end(JSON.stringify({ success: false, error: 'Missing withdrawal data.' }));
        return;
      }

      const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
      const fullName = str(wd.fullName);
      const dateStr = str(wd.date);
      const saccoNumber = str(wd.saccoNumber);
      const amountRaw = str(wd.withdrawalAmount);
      const numericAmount = Number(amountRaw.replace(/,/g, ''));
      const withdrawalReason = str(wd.withdrawalReason);
      const amountInWords = str(wd.amountInWords);
      const declarationAccepted = Boolean(wd.declarationAccepted);

      const frontDoc = wd.nationalIdFront;
      const backDoc = wd.nationalIdBack;
      const decodedFront = decodeDataUrl(frontDoc?.previewUrl);
      const decodedBack = decodeDataUrl(backDoc?.previewUrl);
      const decodedFace = decodeDataUrl(wd.liveFacePhoto);
      const decodedSignature = decodeDataUrl(wd.signatureDataUrl);

      const validationErrors: string[] = [];
      if (!fullName) validationErrors.push('Full Name is required.');
      if (!/^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) {
        validationErrors.push('A valid Date in dd/mm/yyyy format is required.');
      }
      if (!saccoNumber) validationErrors.push('SACCO Number is required.');
      if (!amountRaw || !Number.isFinite(numericAmount) || numericAmount <= 0) {
        validationErrors.push('A valid Withdrawal Amount (MWK) greater than 0 is required.');
      }
      if (!decodedFront || !decodedBack) {
        validationErrors.push('National ID front and back uploads are required.');
      }
      if (!decodedFace) validationErrors.push('Live picture capture is required.');
      if (!declarationAccepted) validationErrors.push('Declaration must be accepted.');
      if (!decodedSignature) validationErrors.push('Electronic signature is required.');

      if (validationErrors.length > 0) {
        res.statusCode = 400;
        res.end(JSON.stringify({ success: false, error: validationErrors[0] }));
        return;
      }

      if (submissionToken && idempotencyMap.has(submissionToken)) {
        const cached = idempotencyMap.get(submissionToken)!;
        res.statusCode = 200;
        res.end(
          JSON.stringify({
            success: true,
            referenceNo: cached.referenceNo,
            submittedAt: cached.submittedAt,
          })
        );
        return;
      }

      if (submissionToken && inFlightMap.has(submissionToken)) {
        try {
          const existing = await inFlightMap.get(submissionToken)!;
          res.statusCode = 200;
          res.end(
            JSON.stringify({
              success: true,
              referenceNo: existing.referenceNo,
              submittedAt: existing.submittedAt,
            })
          );
          return;
        } catch {
          // Allow fresh retry if in-flight promise failed
        }
      }

      const saveWithdrawal = () =>
        runExclusive(async (): Promise<SavedWithdrawalRecord> => {
          if (submissionToken && idempotencyMap.has(submissionToken)) {
            return idempotencyMap.get(submissionToken)!;
          }

          fs.mkdirSync(swdRootDir, { recursive: true });
          const now = new Date();
          const year = String(now.getFullYear());
          const submittedAt = now.toISOString();

          const sequences = readSequences();
          const currentMax = Math.max(sequences[year] || 0, getMaxExistingSeqForYear(year));
          let nextSeq = currentMax + 1;
          let referenceNo = `PMS-SWD-${year}-${String(nextSeq).padStart(4, '0')}`;
          let applicationDir = path.join(swdRootDir, referenceNo);

          while (fs.existsSync(applicationDir)) {
            nextSeq += 1;
            referenceNo = `PMS-SWD-${year}-${String(nextSeq).padStart(4, '0')}`;
            applicationDir = path.join(swdRootDir, referenceNo);
          }

          fs.mkdirSync(applicationDir, { recursive: false });

          try {
            const frontFileName = `national-id-front.${decodedFront!.ext}`;
            fs.writeFileSync(path.join(applicationDir, frontFileName), decodedFront!.buffer);

            const backFileName = `national-id-back.${decodedBack!.ext}`;
            fs.writeFileSync(path.join(applicationDir, backFileName), decodedBack!.buffer);

            const faceFileName = `live-face-photo.${decodedFace!.ext}`;
            fs.writeFileSync(path.join(applicationDir, faceFileName), decodedFace!.buffer);

            const signatureFileName = `signature.${decodedSignature!.ext}`;
            fs.writeFileSync(path.join(applicationDir, signatureFileName), decodedSignature!.buffer);

            const sanitizedRecord = {
              referenceNo,
              submittedAt,
              submissionToken: submissionToken || undefined,
              withdrawalDetails: {
                fullName,
                date: dateStr,
                saccoNumber,
                withdrawalAmountMwk: numericAmount,
                withdrawalReason,
                amountInWords,
              },
              declarationAccepted: true,
              attachments: {
                nationalIdFrontName: str(frontDoc?.name),
                nationalIdBackName: str(backDoc?.name),
                storedFiles: {
                  nationalIdFront: frontFileName,
                  nationalIdBack: backFileName,
                  liveFacePhoto: faceFileName,
                  signature: signatureFileName,
                },
              },
            };

            writeFileAtomic(
              path.join(applicationDir, 'withdrawal.json'),
              JSON.stringify(sanitizedRecord, null, 2)
            );

            sequences[year] = nextSeq;
            writeFileAtomic(sequencesFilePath, JSON.stringify(sequences, null, 2));

            const savedResult: SavedWithdrawalRecord = { referenceNo, submittedAt };
            if (submissionToken) {
              persistIdempotencyRecord(submissionToken, savedResult);
            }

            console.log('[Polymed SACCO Savings Withdrawal API]', {
              referenceNo,
              submittedAt,
              saccoNumber,
              withdrawalAmountMwk: numericAmount,
              status: 'Saved',
            });

            return savedResult;
          } catch (writeErr) {
            try {
              fs.rmSync(applicationDir, { recursive: true, force: true });
            } catch {
              // Ignore cleanup error
            }
            throw writeErr;
          }
        });

      const promise = saveWithdrawal();
      if (submissionToken) {
        inFlightMap.set(submissionToken, promise);
      }

      try {
        const result = await promise;

        const recipientEmail = (
          process.env.OFFICIAL_RECIPIENT_EMAIL ||
          envVars.OFFICIAL_RECIPIENT_EMAIL ||
          ''
        ).trim();
        const smtpHost = (process.env.SMTP_HOST || envVars.SMTP_HOST || '').trim();
        const smtpPort = Number(process.env.SMTP_PORT || envVars.SMTP_PORT || 587);
        const smtpUser = (process.env.SMTP_USER || envVars.SMTP_USER || '').trim();
        const smtpPass = process.env.SMTP_PASS || envVars.SMTP_PASS || '';

        if (recipientEmail && smtpHost && smtpUser && smtpPass) {
          try {
            const transporter = nodemailer.createTransport({
              host: smtpHost,
              port: smtpPort,
              secure: smtpPort === 465,
              auth: { user: smtpUser, pass: smtpPass },
              connectionTimeout: 4000,
              greetingTimeout: 4000,
              socketTimeout: 5000,
            });
            await transporter.sendMail({
              from: `"Polymed SACCO Savings Withdrawal" <${smtpUser}>`,
              to: recipientEmail,
              subject: `New Savings Withdrawal Request: ${result.referenceNo}`,
              text: `A new savings withdrawal request (${result.referenceNo}) was submitted at ${result.submittedAt} by ${fullName} (SACCO No: ${saccoNumber}) for MWK ${numericAmount}.`,
            });
          } catch {
            // Saved on disk; email is optional
          }
        }

        res.statusCode = 200;
        res.end(
          JSON.stringify({
            success: true,
            referenceNo: result.referenceNo,
            submittedAt: result.submittedAt,
          })
        );
      } catch (err) {
        console.error(
          '[Polymed SACCO Savings Withdrawal API] Submission error:',
          (err as Error)?.message || 'Unknown error'
        );
        res.statusCode = 500;
        res.end(
          JSON.stringify({
            success: false,
            error:
              'We could not save your withdrawal request right now. Your details have been kept—please try again.',
          })
        );
      } finally {
        if (submissionToken) {
          inFlightMap.delete(submissionToken);
        }
      }
    });
  };
}

function documentSubmissionApiPlugin(envVars: Record<string, string>) {
  const docHandler = createSubmissionHandler(envVars);
  const contactHandler = createContactHandler(envVars);
  const careersHandler = createCareersApplicationHandler(envVars);
  const membershipHandler = createMembershipApplicationHandler(envVars);
  const loanHandler = createLoanApplicationHandler(envVars);
  const mobileBankingHandler = createMobileBankingRegistrationHandler(envVars);
  const savingsWithdrawalHandler = createSavingsWithdrawalHandler(envVars);
  return {
    name: 'document-submission-api',
    configureServer(server: any) {
      server.middlewares.use('/api/submit-documents', docHandler);
      server.middlewares.use('/api/contact-message', contactHandler);
      server.middlewares.use('/api/careers-application', careersHandler);
      server.middlewares.use('/api/membership-application', membershipHandler);
      server.middlewares.use('/api/loan-application', loanHandler);
      server.middlewares.use('/api/mobile-banking-registration', mobileBankingHandler);
      server.middlewares.use('/api/savings-withdrawal', savingsWithdrawalHandler);
    },
    configurePreviewServer(server: any) {
      server.middlewares.use('/api/submit-documents', docHandler);
      server.middlewares.use('/api/contact-message', contactHandler);
      server.middlewares.use('/api/careers-application', careersHandler);
      server.middlewares.use('/api/membership-application', membershipHandler);
      server.middlewares.use('/api/loan-application', loanHandler);
      server.middlewares.use('/api/mobile-banking-registration', mobileBankingHandler);
      server.middlewares.use('/api/savings-withdrawal', savingsWithdrawalHandler);
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const envVars = loadEnv(mode, process.cwd(), '');
  const fallbackMapsKey =
    envVars.GOOGLE_MAPS_API_KEY || process.env.GOOGLE_MAPS_API_KEY || '';
  return {
    plugins: [react(), tailwindcss(), documentSubmissionApiPlugin(envVars)],
    define: {
      __GMP_FALLBACK_KEY__: JSON.stringify(fallbackMapsKey),
    },
    server: {
      port: 3000,
      host: '0.0.0.0',
      allowedHosts: true,
    },
  };
});
