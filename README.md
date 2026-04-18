# The Luminous Creation House

A full-stack website for a dual-service brand that combines a creative studio with a global travel desk.

## Stack

- React + Vite frontend
- Node.js + Express backend
- MySQL schema for HeidiSQL or other MySQL clients

## Setup

1. Copy `.env.example` to `.env` and adjust values if needed.
2. Optionally import `database/schema.sql` into your MySQL instance from HeidiSQL if you want to inspect or manage the schema manually.
3. Run `npm install`.
4. Start the backend with `npm run dev:backend`.
5. Start the frontend with `npm run dev:frontend`.

## Notes

- The frontend is mobile-first and uses pure CSS animations instead of `framer-motion` or AOS.
- The hero uses gradients instead of a missing video file, so the homepage stays stable without media assets.
- Visa intake supports secure document upload fields, passport expiry validation, dynamic destination guidance, and privacy-policy consent.
- On startup the backend creates the database and tables automatically when MySQL is reachable.
- If MySQL is unavailable, the backend falls back to in-memory storage so the UI can still be demonstrated.
- Confirmation emails are sent automatically when SMTP variables are configured. Without SMTP, the app simulates the send and still returns a unique reference number.
- Production deployment should run over HTTPS so sensitive travel data is protected in transit.
