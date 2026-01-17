# MCPAC Mailer Backend (Node.js)

Receives a PDF from the mobile app and emails it to hjkotze1@gmail.com
- Email body is intentionally EMPTY
- Subject includes the reference

## Requirements
- Node.js 18+

## Setup
1) Create a Gmail **App Password**
   - Turn on 2‑Step Verification on the Gmail account that will send emails.
   - Create an App Password for "Mail".
2) Copy `.env.example` to `.env` and fill values.

## Run locally
- `npm install`
- `npm run dev`
Server runs on: http://localhost:8787

## Deploy
You can deploy this to any host that supports Node (Render, Fly.io, VPS, etc.)
Set the same env vars.

## API
POST /api/v1/submit  (multipart/form-data)
- fields:
  - reference (string)
  - payload_json (string, optional)
- file:
  - pdf (application/pdf)

Response:
- { "status": "ok" }

