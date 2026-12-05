# We The People onboarding

Training site for the We The People team: courses, quizzes, acknowledgments, certificates and completion reporting for admins.

- Live site: https://wethepeopletraining.github.io/wtp-onboarding-lms/
- Hosting: GitHub Pages serves `index.html` from the `main` branch.
- Accounts and data: Supabase (project `wtp-onboarding-lms`). People create an account with name, email and password, then sign in. Access rules live in the database (`supabase/schema.sql`), so learners only see their own records and team leads only their team.
- Account creation and password resets run in the `account` edge function (`supabase/functions/account/index.ts`). Password resets use a code the admin issues from the People page.
- Emails are previews in the admin's Email outbox; nothing is sent yet.

## Editing

Edit `src/app.html` (and `src/seed.js` for the starter content), then run `python3 src/build.py` to rebuild `index.html`.

The Supabase key in the page is the publishable key, which is meant to be public. Nothing secret is stored in this repository.
