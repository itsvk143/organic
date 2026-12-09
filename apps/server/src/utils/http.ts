import crypto from 'node:crypto';
import type { Request, Response } from 'express';

export function sendPublicJson(req: Request, res: Response, data: unknown, maxAgeSeconds = 300) {
  const payload = JSON.stringify(data);
  const etag = `"${crypto.createHash('sha1').update(payload).digest('hex')}"`;
  const ifNoneMatch = req.headers['if-none-match'];

  if (ifNoneMatch && ifNoneMatch === etag) {
    res
      .status(304)
      .setHeader('ETag', etag)
      .setHeader('Cache-Control', `public, s-maxage=${maxAgeSeconds}, stale-while-revalidate=600`)
      .end();
    return;
  }

  res
    .status(200)
    .setHeader('Content-Type', 'application/json')
    .setHeader('ETag', etag)
    .setHeader('Cache-Control', `public, s-maxage=${maxAgeSeconds}, stale-while-revalidate=600`)
    .send(payload);
}

export function sendPrivateJson(res: Response, data: unknown, status = 200) {
  res.status(status).setHeader('Cache-Control', 'no-store, private').json(data);
}
