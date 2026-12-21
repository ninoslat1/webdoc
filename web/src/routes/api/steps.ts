// routes/api/steps.ts
import type { Step } from '#/types/step';
import { createFileRoute } from '@tanstack/react-router'

const steps: Step[] = []

export const Route = createFileRoute('/api/steps')({
  server: {
    handlers: {
      GET: async () => {
        return Response.json(steps)
      },
      POST: async ({request}) => {
        const { text, url, image, x, y } = await request.json();
        steps.push({ text, url, image, x, y });
        return Response.json({ ok: true }, { status: 201 });
      }
    },
  },
})