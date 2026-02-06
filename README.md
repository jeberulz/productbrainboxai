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

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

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

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
