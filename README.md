# ProductBrainBox

A product design sprint planning tool built for designers who ship.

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

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result. The root route redirects to `/login`.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), the primary font for ProductBrainBox.

## Project Documentation

For complete project rules, tech stack details, and coding conventions, see [`../claude.md`](../claude.md).

## Tech Stack

- Next.js 15 (App Router)
- Convex (real-time backend)
- Better Auth
- shadcn/ui (Lyra style, Emerald theme)
- Tailwind CSS v4
- HugeIcons
- Geist font
- Framer Motion

## Key Commands

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## shadcn/ui Configuration

ProductBrainBox uses the following shadcn configuration:

- **Style**: Lyra
- **Base Color**: Gray
- **Theme**: Emerald
- **Icon Library**: HugeIcons
- **Font**: Geist

See `../claude.md` for exact CSS variables and configuration details.

## Learn More

To learn more about the technologies used:

- [Next.js Documentation](https://nextjs.org/docs)
- [Convex Documentation](https://docs.convex.dev/)
- [shadcn/ui Documentation](https://ui.shadcn.com/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

## Production Deployment

### Initial Setup

ProductBrainBox requires both Convex and Vercel configuration for production.

#### 1. Create Production Convex Deployment

1. Go to [Convex Dashboard](https://dashboard.convex.dev/)
2. Navigate to your ProductBrainBox project
3. Create a new **production** deployment
4. Copy the production deployment URL (format: `https://[deployment-name].convex.cloud`)
5. Copy the production deployment ID (format: `prod:[deployment-name]`)

#### 2. Configure Vercel Environment Variables

Go to your Vercel project → **Settings** → **Environment Variables** and add:

```
NEXT_PUBLIC_CONVEX_URL=https://[your-prod-deployment].convex.cloud
CONVEX_DEPLOYMENT=prod:[your-prod-deployment]
AUTH_SECRET=[generate-new-secret]
AUTH_TRUST_HOST=true
BETTER_AUTH_URL=https://productbrainbox.ai
```

**Generate AUTH_SECRET:**
```bash
openssl rand -base64 32
```

**Important:** Set these for "Production" environment only. Keep dev deployment in `.env.local` for local development.

#### 3. Deploy to Vercel

Push to your main branch:
```bash
git push origin main
```

Vercel will automatically deploy with the new environment variables.

#### 4. Seed Production Database

After first deployment, seed the database with demo data:

```bash
./scripts/seed-production.sh
```

Or manually:
```bash
npx convex run seed:seedDatabase --prod
```

This creates the AutoCrew demo project with:
- 14 phases
- 52 tasks with detailed descriptions
- 50 deliverables
- Research data (competitors, personas, references)

#### 5. First User Setup

**Automatic (recommended):** The first user who signs up will automatically become the owner of the AutoCrew demo project.

**Manual:** To link a specific user to the seed project:
1. Sign up as a user in production
2. Get the userId from [Convex Dashboard](https://dashboard.convex.dev/) → Data tab → users table
3. Run:
   ```bash
   npx convex run admin:linkSeedProjectToUser '{"userId":"[user-id]"}' --prod
   ```

### Redeployment

Vercel automatically redeploys on git push. The Convex database persists between deployments.

### Troubleshooting

**App won't load / "Cannot connect to Convex":**
- Verify `NEXT_PUBLIC_CONVEX_URL` is set in Vercel
- Check the URL matches your production Convex deployment
- Trigger a new deployment after setting environment variables

**First user can't see the AutoCrew project:**
- Check if seed script ran successfully (check Convex dashboard → Data tab)
- Verify the project's `userId` field (should be auto-updated on first signup)
- Manually link using `admin:linkSeedProjectToUser` command

**Database is empty:**
- Run the seed script: `./scripts/seed-production.sh`
- Verify seed ran: Check Convex dashboard → Data tab → projects table

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
