# SLC Lunatics

Next.js site for slclunatics.com. Events and checkout come from Ticket Tailor. Signups go through Resend.

## Run it

```bash
npm install
npm run dev
```

Without keys you get labeled sample events. For real ones, copy `.env.example` to `.env.local` and
fill it in. `npm run dev:mock` also fakes the email service, for trying the signup forms.

Other commands: `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`.

## Deploy to Vercel

1. Push this folder to a Git repository and import it in Vercel. The defaults are correct.
2. Add the variables from `.env.example` under Settings > Environment Variables.
3. Redeploy, check the preview address, then point slclunatics.com at the project.

## Where things are

| To change | Edit |
| --- | --- |
| Events, prices, descriptions, posters | Ticket Tailor. The site picks up changes within a minute or so. |
| Home page text and quotes | `src/app/page.tsx` |
| Artist, vendor and volunteer text and form questions | `src/lib/contributors.ts` |
| Colors and layout | `src/app/globals.css` |

## How it behaves

- Draft, hidden, private and finished events are not shown.
- If Ticket Tailor's API is down or the key is missing, the events page shows Ticket Tailor's own
  box office widget, so tickets can still be bought.
- Contributor signups are emailed, not stored in a database. Newsletter signups become Resend contacts.
- Old WordPress addresses such as `/artist-signup` redirect to the new pages.
