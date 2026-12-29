# SLC Lunatics

Next.js site for slclunatics.com. Events and checkout come from Ticket Tailor. Signups are emailed to you through Gmail.

## Run it

```bash
npm install
npm run dev
```

Without a Ticket Tailor key you get labeled sample events. For real ones, copy `.env.example` to `.env.local` and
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
- Without `TICKET_TAILOR_API_KEY`, every environment (the live site included) shows the labeled
  sample events. With a key, it shows your real events in the same list.
- If a key is set but Ticket Tailor's API is down, the events page shows Ticket Tailor's own box
  office widget, so tickets can still be bought.
- Email list and contributor signups are emailed to `SIGNUP_EMAIL_TO`. They are not stored anywhere else.
- Old WordPress addresses such as `/artist-signup` redirect to the new pages.
