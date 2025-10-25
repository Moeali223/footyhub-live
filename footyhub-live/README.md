# FootyHub Live

FootyHub Live is a lightweight, ad-ready website where users can watch live soccer matches, see today’s schedule, check upcoming fixtures, and replay recent games.

## Tech Stack

- **Frontend:** Next.js (App Router) with React and Tailwind CSS
- **Backend:** Next.js API Routes
- **Database:** Supabase (PostgreSQL)
- **Deployment:** Vercel (via GitHub integration)

## Features

- **Home Page:** Hero banner, tabs for "Live Now", "Today", and "Upcoming" matches.
- **Match Page:** Embedded video player, match details, backup video links, countdown timer for upcoming matches, auto-switch to backup link on error, "Starting soon..." poller.
- **Replays Page:** Grid of past matches with thumbnails and timestamps, linking to the match page for replay.
- **Admin Dashboard:** Password-protected page to add, edit, and delete matches.
- **UI/UX:** Mobile-first responsive design, dark theme by default with a toggle switch in the navbar.
- **Monetization:** Placeholder divs (`ad-banner-top`, `ad-banner-bottom`) on each page for ad code.
- **Automation:** Hourly cron job (Vercel Scheduled Function) to move finished live matches to the replay section.

## Setup and Installation

1.  **Clone the repository:**
    ```bash
    git clone <your-github-repo-url>
    cd footyhub-live
    ```

2.  **Install dependencies:**
    ```bash
    pnpm install
    ```

3.  **Set up Environment Variables:**
    Create a `.env.local` file in the root of your project and add the following environment variables. You will also need to set these up in your Vercel project settings.

    ```env
    # Supabase Configuration (get these from your Supabase project settings)
    NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
    NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_public_key

    # Admin Dashboard Password (choose a strong password)
    ADMIN_PASS=change-me-123

    # Cron Job Secret (generate a strong random string for securing the cron endpoint)
    CRON_SECRET=your_strong_random_cron_secret
    ```

4.  **Set up Supabase Database:**
    - Go to your Supabase project.
    - Navigate to the "SQL Editor".
    - Click "New query".
    - Copy the contents of `supabase_schema.sql` (provided in the project root or previously) and run it to create the `matches` table, policies, and the `move_finished_to_replays` function.

5.  **Configure Vercel Cron Job (Scheduled Function):**
    - In your Vercel project settings, navigate to "Cron Jobs".
    - Add a new cron job:
        - **Schedule:** `0 * * * *` (runs at the start of every hour).
        - **Path:** `/api/cron` (this is the API route that triggers the Supabase function).
        - **Method:** GET
    - Ensure your `CRON_SECRET` environment variable is set in Vercel for this cron job to be authorized.

6.  **Run the development server:**
    ```bash
    pnpm dev
    ```
    Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

## Adding Matches (Admin Dashboard)

1.  Navigate to `/admin` on your deployed site (or locally).
2.  Enter the admin password (the one you set for `ADMIN_PASS`).
3.  Use the form to add new matches or edit/delete existing ones.
    - **Title:** Display title for the match (e.g., "Champions League Final").
    - **Home Team:** Name of the home team.
    - **Away Team:** Name of the away team.
    - **Kick-off Datetime:** The scheduled start time of the match. Use the datetime picker or enter in `YYYY-MM-DDTHH:mm` format (it will be converted to ISO for storage).
    - **Competition:** (Optional) Name of the league or competition.
    - **Embed URL 1 (Main):** The primary iframe embed URL for the live stream.
    - **Embed URL 2 (Backup):** (Optional) A backup iframe embed URL.
    - **Replay URL:** (Optional) The URL for the match replay (often the same as an embed URL, but can be different). This is used by the cron job when moving a match to replays.
    - **Thumbnail URL:** (Optional) URL for an image to display for the match card.
    - **Is Live?:** Check this if the match is currently live. The cron job will eventually mark it as finished.
    - **Is Finished (Replay)?:** Check this if the match is already a replay (e.g., manually adding an old match).

## Adding Ad Code

To add advertisements (e.g., Google AdSense):

1.  Open the `src/app/layout.tsx` file.
2.  Locate the placeholder divs:
    ```html
    <div id="ad-banner-top">...</div>
    <div id="ad-banner-bottom">...</div>
    ```
3.  Replace the placeholder content (or the entire div if your ad code includes its own container) with your ad snippet code.

## Changing the Admin Password

To change the admin password:

1.  Update the `ADMIN_PASS` environment variable in your Vercel project settings to your new desired password.
2.  If running locally, update it in your `.env.local` file as well.

The application will use the new password for authorizing access to the admin API routes.

## Code Quality

- The project is set up with ESLint and Prettier for code linting and formatting.
- Run `pnpm lint` to check for linting issues.
- Run `pnpm format` to automatically format the code (if Prettier is configured in your editor, it might do this on save).

## Deployment

- This project is configured for easy deployment to Vercel.
- Connect your GitHub repository to a new Vercel project.
- Vercel will automatically build and deploy your site upon pushes to the main branch.
- Ensure all necessary environment variables (as listed above) are configured in your Vercel project settings.

