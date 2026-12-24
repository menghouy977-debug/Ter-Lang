This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Customizing your story

Update `config/aboutUs.ts` to edit display names, the website description, relationship story, verified dates, favorite memories, and their photo paths. The homepage, About Us page, relationship counter, and timeline use this shared configuration. Add only dates and memories from your own collection.

The bilingual love letter remains editable in `app/data/story.ts`. The canonical About Us page is `/about-us`; the previous `/contact` route redirects there.

The cinematic welcome is shown once per browser tab session. The header appearance switch saves the chosen theme, and the gallery search filters the existing memory collections.

## Private photo administration

The photo manager is available at `/admin/login`. There is no public registration flow; create or invite the authorized account through Supabase Auth. Access is checked on the server against the configured admin user ID, and the database and storage policies enforce the same restriction.

Before using the photo manager:

1. For a fresh photo-admin setup, apply these SQL files manually and in order to the existing Supabase project (for example, in the Supabase SQL Editor): `20261225010000_admin_photo_management.sql`, `20261225020000_fix_photo_upload_storage_rls.sql`, `20261225030000_memory_albums.sql`, `20261225040000_album_cover_uploads.sql`, then `20261225050000_festival_calendar.sql`. If the first four migrations are already applied, apply only `20261225050000_festival_calendar.sql`. The app does not run migrations. They expect the existing `memories` storage bucket to exist and remain private; they do not add public bucket access. The photo upload migration configures Supabase Storage's native 10 MB/JPG-PNG-WebP limits and authorizes uploads through matching pending admin metadata. The albums migration secures album management and assigns existing photos based on their current category without moving storage objects or deleting photo records. The cover migration adds dedicated, admin-only cover metadata and extends the pending-upload policy without weakening the private bucket. The festival migration creates a separate RLS-protected calendar table and does not change photo or storage policies.
2. Keep the existing `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` settings.
3. Add `SUPABASE_SERVICE_ROLE_KEY` to the local `.env.local` and the Vercel project’s server-side environment variables. Use the project’s service-role secret from Supabase; never prefix it with `NEXT_PUBLIC_`, expose it to client code, or commit it. The server uses it only to query published metadata and create short-lived photo links after checking each photo is public and verified.
4. Restart the local development server after changing environment variables.

The manager accepts JPG, PNG, and WebP files up to 10 MB each. Uploads use server-generated paths, begin as pending, and become visible only after the server verifies the stored file’s size and image signature. New photos default to private. Only ready photos marked public are returned by the server-side gallery endpoints; private storage objects have no public storage policy.

The original static gallery photos remain unchanged. Published uploads appear in the main gallery and their matching Trips, Graduation, and Our Future collection pages. Run `npm run lint` and `npm run build` after applying the migration and configuring the server-only environment variable.

Albums can be created, edited, reordered, and deleted when empty from the Albums section of `/admin/dashboard`. Existing categories remain separate metadata; existing photos are assigned to a corresponding starter album by the migration. New albums default to private, and only ready public photos in public albums are listed by public album/photo APIs.

Each album editor can upload a dedicated JPG, PNG, or WebP cover up to 10 MB, preview it before upload, replace it, or remove it. Dedicated covers stay in the private `memories` bucket and do not appear in the photo gallery. A server-side delivery route exposes a short-lived URL only when the album is public; private covers require the authorized admin session. Existing gallery photos can still be selected as covers.

## Festival calendar

The theme switcher defaults to Auto and uses `Asia/Phnom_Penh` to evaluate dates. Valentine's Day (February 14), Halloween (October 31), Christmas (December 25), and International New Year (January 1) recur from the built-in Gregorian calendar. Cambodian dates, including Khmer New Year, Pchum Ben, Visak Bochea, Meak Bochea, Water Festival, and the Royal Ploughing Ceremony, are never calculated or guessed; without a verified schedule they remain marked as awaiting confirmation and do not activate automatically.

After manually applying `20261225050000_festival_calendar.sql`, the authorized admin can manage years 2000–2200 from the Festival Calendar section of `/admin/dashboard`. Enter the exact Gregorian dates and an HTTPS source, verify it against an authoritative Cambodian calendar, and confirm before publishing. Unverified dates are not returned by the public calendar endpoint. Fixed-date celebrations can be overridden or disabled for an individual year; clearing an override restores the recurring default. The public site refreshes verified schedules periodically, so published database date changes do not require a code deployment.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
