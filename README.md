# Cebu City Heritage & Festival Guide

A four-page cultural heritage and tourism guide for Cebu City, Cebu, Philippines.
Built with Astro, Tailwind CSS v4 and GSAP.

## Requirements
- Node.js 22.23.4 or newer
- npm
- Git

## Run locally
```bash
npm install
npm run dev
```
Open the local URL shown in your terminal, usually http://localhost:4321.

## Contact form email
The visitor form sends an HTML-formatted email through the Gmail API.

1. In Google Cloud Console, enable the Gmail API and create OAuth credentials for the Gmail account that will send messages.
2. Grant the OAuth credentials the `https://www.googleapis.com/auth/gmail.send` scope and generate an offline refresh token for the sending account.
3. Configure `GMAIL_CLIENT_ID`, `GMAIL_CLIENT_SECRET`, `GMAIL_REFRESH_TOKEN`, `GMAIL_USER`, and `GMAIL_TO_EMAIL` in `.env` for local development and in Vercel Project Settings → Environment Variables for deployment.
4. Set `GMAIL_USER` to the same Gmail account authorized by the refresh token. Set `GMAIL_TO_EMAIL` to the inbox that should receive inquiries.

Keep OAuth credentials and refresh tokens private. Do not commit `.env`. Restart local development or redeploy Vercel after changing environment variables.

## Build and preview
```bash
npm run build
npm run preview
```

## Routes
- `/` Home
- `/landmarks` Heritage & Landmarks
- `/festivals` Festivals & Cultural Calendar
- `/visit` Visitor Guide & Tourism Desk

## Deploy to Vercel
1. Push this project to a new public GitHub repository.
2. In Vercel, choose Add New → Project and import the repository.
3. Use `npm run build` as the build command and `dist` as the output directory.
4. Deploy and test all four routes.

## Important
Festival dates, opening hours, admission rules, and site access may change. Confirm details with official Cebu City or site announcements before visiting.
