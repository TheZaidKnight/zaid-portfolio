# Zaid Masood's portfolio

A portfolio site with a standard 2D page and an optional 3D scene, the Sanctum, at `/#sanctum`. Built with Next.js, TypeScript, Tailwind CSS, Framer Motion and React Three Fiber.

## Run it

```bash
npm install
npm run dev
```

The site opens at http://localhost:3000. Before deploying, check it with `npm run lint` and `npm run build`.

## AI assistant

The chat needs a Gemini API key. Copy `.env.example` to `.env.local` and fill in `GEMINI_API_KEY`, and add the same variable in Vercel. Without a key, the chat quotes matching passages from the portfolio.

## Where things are

- `src/data`: all portfolio content. The 2D page, the 3D scene, the resume and the assistant read from here.
- `src/components/sections`: the 2D page.
- `src/components/scene`: the 3D scene and its games. Labels and positions are in `hotspots.ts`.
- `src/components/overlay`: panels shown over the 3D scene.
- `src/app/resume`: the printable resume.
- `src/app/api/chat`: the assistant's API.
