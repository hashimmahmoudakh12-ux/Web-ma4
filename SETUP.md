# Booking system setup

You do this once. It takes about 30 minutes. You need three free accounts: **Supabase** (stores bookings and handles team sign-in), **Resend** (sends the emails) and your existing **Vercel** (hosts the website).

Never paste keys into chats, emails or the website's code, except the two "public" values in step 5.

---

## 1. Supabase: create the database

1. Go to [supabase.com](https://supabase.com), sign up, and click **New project**. Pick a name (e.g. `al-maqam`), a strong database password (save it somewhere safe), and the region closest to you.
2. When it's ready, open **SQL Editor → New query**.
3. Open `supabase/schema.sql` from this repository, copy all of it, paste it in, and click **Run**. You should see "Success".

## 2. Supabase: team sign-in

Go to **Authentication → Sign In / Providers**.

- **Email**: leave it on. Team members get a sign-in link by email.
- **Google** (optional, free):
  1. In [Google Cloud Console](https://console.cloud.google.com), create a project → **APIs & Services → OAuth consent screen** (External, add your app name and email).
  2. **Credentials → Create credentials → OAuth client ID → Web application**.
  3. Under **Authorized redirect URIs**, paste the callback URL Supabase shows on its Google provider page (it ends in `/auth/v1/callback`).
  4. Copy the Client ID and Client Secret into Supabase's Google provider and turn it on.
- **Apple** (optional): needs a paid Apple Developer account (99 USD a year). You can add it later; everything works without it.

Then go to **Authentication → URL Configuration**:

- **Site URL**: your website, e.g. `https://almaqamalmahmoud.com`
- **Redirect URLs**: add `https://almaqamalmahmoud.com/team/`

## 3. Supabase: copy your keys

Go to **Project Settings → API** (or **API Keys**) and keep this tab open. You need:

- **Project URL**
- **anon / public key** (safe to be public)
- **service_role key** (secret: only ever goes into Vercel)

## 4. Resend: email sending

1. Sign up at [resend.com](https://resend.com).
2. **Domains → Add domain** and add your website's domain. Resend shows a few DNS records; add them where you bought your domain, then click **Verify**. Without a verified domain, Resend can only send test emails to your own address.
3. **API Keys → Create API key**. Copy it.

## 5. Put the public values in the site

Open `team/config.js` and fill in the **Project URL** and the **anon / public key**. These two are meant to be public; your data is protected by the database rules.

Commit and push that change.

## 6. Vercel: add the secret settings

In Vercel, open your project → **Settings → Environment Variables**, and add each of these (for Production):

| Name | Value |
| --- | --- |
| `SUPABASE_URL` | the Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | the service_role key |
| `RESEND_API_KEY` | the Resend API key |
| `MAIL_FROM` | e.g. `Al Maqam Al Mahmoud <bookings@almaqamalmahmoud.com>` (must use your verified domain) |
| `BOOKING_NOTIFY_EMAILS` | email(s) that should always get new bookings, comma-separated, e.g. `Almaqamalmahmoud1@gmail.com` |
| `SITE_URL` | `https://almaqamalmahmoud.com` |

Then go to **Deployments**, open the latest one, and click **Redeploy** so the settings take effect.

## 7. Make yourself the first manager

1. Visit `https://almaqamalmahmoud.com/team/`, sign in, and choose **Management**. You'll see "Waiting for approval".
2. In Supabase, open **SQL Editor** and run (with the email you signed in with):

   ```sql
   update public.profiles set role = 'management', status = 'approved' where email = 'you@example.com';
   ```

3. Refresh `/team/`. You're in.

From now on, when performers or other managers sign up, approve them from the dashboard. Nobody sees bookings until a manager approves them.

## 8. Test it

Make a booking on the website's Book page. You should get the "new request" email, the client address gets a "we received your request" email, and the booking appears in the dashboard.
