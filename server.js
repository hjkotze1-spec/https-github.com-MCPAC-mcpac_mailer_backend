import express from 'express';
import cors from 'cors';
import multer from 'multer';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 15 * 1024 * 1024 } });

const PORT = process.env.PORT || 8787;
const MAIL_TO = process.env.MAIL_TO || 'hjkotze1@gmail.com';
const GMAIL_USER = process.env.GMAIL_USER;
const GMAIL_APP_PASSWORD = process.env.GMAIL_APP_PASSWORD;
const SUBJECT_PREFIX = process.env.SUBJECT_PREFIX || 'Pest Animal Report – MCPAC – REF# ';
const ALLOWED_ORIGINS = process.env.ALLOWED_ORIGINS || '*';

app.use(cors({ origin: ALLOWED_ORIGINS === '*' ? true : ALLOWED_ORIGINS.split(',').map(s => s.trim()) }));

app.get('/health', (_req, res) => res.json({ ok: true }));

app.post('/api/v1/submit', upload.single('pdf'), async (req, res) => {
  try {
    const reference = (req.body.reference || '').toString().trim();
    if (!reference) return res.status(400).json({ error: 'Missing reference' });

    if (!req.file) return res.status(400).json({ error: 'Missing pdf file' });

    if (!GMAIL_USER || !GMAIL_APP_PASSWORD) {
      return res.status(500).json({ error: 'Email not configured. Set GMAIL_USER and GMAIL_APP_PASSWORD' });
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: GMAIL_USER,
        pass: GMAIL_APP_PASSWORD,
      },
    });

    const subject = `${SUBJECT_PREFIX}${reference}`;

    // IMPORTANT: Empty email body, per requirement.
    await transporter.sendMail({
      from: GMAIL_USER,
      to: MAIL_TO,
      subject,
      text: '', // empty body
      attachments: [
        {
          filename: req.file.originalname || `MCPAC_Report_${reference}.pdf`,
          content: req.file.buffer,
          contentType: 'application/pdf',
        },
      ],
    });

    return res.json({ status: 'ok' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err?.message || 'Server error' });
  }
});

app.listen(PORT, () => {
  console.log(`MCPAC backend listening on http://localhost:${PORT}`);
});
