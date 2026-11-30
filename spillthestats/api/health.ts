import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getPatch } from './_lib/staticData.js';

export default function healthHandler(req: VercelRequest, res: VercelResponse): void {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.status(405).json({
      error: {
        code: 'METHOD_NOT_ALLOWED',
        message: 'This request method is not supported.',
      },
    });
    return;
  }

  res.status(200).json({ ok: true, patch: getPatch() });
}
