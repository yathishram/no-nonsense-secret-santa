# No-Nonsense Secret Santa

A simple, straightforward Secret Santa app built with Next.js, Supabase, and Resend.

## Features

- Admin creates a Secret Santa event
- Share a link for people to register
- Automatic random assignment on a selected date
- Email notifications sent to all participants

## Setup Instructions

### 1. Supabase Setup

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Once the project is created, go to the SQL Editor
3. Copy and paste the contents of `supabase-schema.sql` and run it
4. Go to Project Settings > API to get your:
   - Project URL (`NEXT_PUBLIC_SUPABASE_URL`)
   - Anon/Public key (`NEXT_PUBLIC_SUPABASE_ANON_KEY`)

### 2. Resend Setup

1. Go to [resend.com](https://resend.com) and create an account
2. Create an API key
3. Save the API key as `RESEND_API_KEY`

### 3. Environment Variables

1. Copy `.env.local.example` to `.env.local`:
   ```bash
   cp .env.local.example .env.local
   ```

2. Fill in the values in `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   RESEND_API_KEY=your_resend_api_key
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

### 4. Run the App

```bash
npm run dev
```

Visit `http://localhost:3000`

## How to Use

1. **Create an account** - Register as an admin
2. **Create an event** - Set the name and assignment date
3. **Share the link** - Send the participant registration link to your group
4. **Wait for the date** - On the assignment date, random assignments happen automatically
5. **Everyone gets an email** - Each participant receives an email with their assigned person

## Scheduled Assignment (Cron Job)

For automatic assignment on the selected date, set up a cron job to call:
```
GET /api/cron/process-assignments
```

You can use:
- **Vercel Cron Jobs** (if deployed on Vercel)
- **GitHub Actions** with a scheduled workflow
- **External cron service** like cron-job.org

Example Vercel cron config (`vercel.json`):
```json
{
  "crons": [
    {
      "path": "/api/cron/process-assignments",
      "schedule": "0 0 * * *"
    }
  ]
}
```

This will run daily at midnight UTC and process any events that are due for assignment.
