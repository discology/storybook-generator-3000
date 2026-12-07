import { constants, gzipSync } from "node:zlib";
import type { NextFunction, Request, Response } from "express";

const MIN_BYTES = 1024;
const JSON_CONTENT_TYPE = /^application\/(?:[^;]+\+)?json(?:;|$)/i;

// Compress only large JSON bodies clients can accept as gzip. Keeping this
// focused avoids spending CPU on small responses, images, and already-compressed
// content. Express still calculates the compressed Content-Length and ETag.
export function compressJson(req: Request, res: Response, next: NextFunction) {
  const send = res.send.bind(res);
  res.send = ((body: unknown) => {
    const contentType = String(res.getHeader("Content-Type") ?? "");
    if (
      (typeof body !== "string" && !Buffer.isBuffer(body)) ||
      !JSON_CONTENT_TYPE.test(contentType) ||
      body.length < MIN_BYTES ||
      res.statusCode === 204 ||
      res.statusCode === 304 ||
      res.hasHeader("Content-Encoding")
    ) {
      return send(body);
    }

    res.vary("Accept-Encoding");
    if (!req.acceptsEncodings("gzip")) return send(body);

    try {
      const compressed = gzipSync(body, { level: constants.Z_BEST_SPEED });
      if (compressed.length >= body.length) return send(body);
      res.setHeader("Content-Encoding", "gzip");
      res.removeHeader("Content-Length");
      return send(compressed);
    } catch {
      // Compression is an optimization, never a reason to fail a response.
      return send(body);
    }
  }) as Response["send"];
  next();
}
