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

function documentSubmissionApiPlugin(envVars: Record<string, string>) {
  const docHandler = createSubmissionHandler(envVars);
  const contactHandler = createContactHandler(envVars);
  const careersHandler = createCareersApplicationHandler(envVars);
  return {
    name: 'document-submission-api',
    configureServer(server: any) {
      server.middlewares.use('/api/submit-documents', docHandler);
      server.middlewares.use('/api/contact-message', contactHandler);
      server.middlewares.use('/api/careers-application', careersHandler);
    },
    configurePreviewServer(server: any) {
      server.middlewares.use('/api/submit-documents', docHandler);
      server.middlewares.use('/api/contact-message', contactHandler);
      server.middlewares.use('/api/careers-application', careersHandler);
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
