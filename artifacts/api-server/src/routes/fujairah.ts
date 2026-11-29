import express, {
  Router,
  type ErrorRequestHandler,
  type IRouter,
} from "express";
import {
  createFujairahHandler,
  maxBodyBytes,
  type FujairahStore,
} from "../../../../lib/fujairah-domain/src/http";
import type { Session } from "../../../../lib/fujairah-domain/src/contracts";

const router: IRouter = Router();
const records = new Map<string, { data: Session; etag: string }>();
const store: FujairahStore = {
  async getWithMetadata(id) {
    const record = records.get(id);
    if (!record) return null;
    records.delete(id);
    records.set(id, record);
    return record;
  },
  async setJSON(id, data, options) {
    const prior = records.get(id);
    if (
      "onlyIfNew" in options
        ? prior
        : !prior || prior.etag !== options.onlyIfMatch
    )
      return { modified: false };
    if (prior) {
      records.delete(id);
    } else if (records.size >= 128) {
      const oldest = records.keys().next().value;
      if (oldest) records.delete(oldest);
    }
    records.set(id, { data, etag: String(data.version) });
    return { modified: true };
  },
};
const handle = createFujairahHandler({
  base: "/api/fujairah",
  getStore: () => store,
});

router.use(
  express.raw({ type: () => true, limit: maxBodyBytes, inflate: false }),
);
router.use(async (req, res) => {
  const queryAt = req.originalUrl.indexOf("?");
  const url =
    "http://localhost/api/fujairah" +
    req.path +
    (queryAt < 0 ? "" : req.originalUrl.slice(queryAt));
  const headers = new Headers();
  for (const key of [
    "content-type",
    "x-fujairah-role",
    "x-fujairah-session",
    "x-fujairah-simulate",
  ]) {
    const value = req.get(key);
    if (value !== undefined) headers.set(key, value);
  }
  const body =
    req.method === "POST" && Buffer.isBuffer(req.body)
      ? new Uint8Array(req.body)
      : undefined;
  const response = await handle(
    new Request(url, { method: req.method, headers, body }),
  );
  response.headers.forEach((value, key) => res.setHeader(key, value));
  res.status(response.status).send(await response.text());
});

const parseError: ErrorRequestHandler = (error, _req, res, _next) => {
  const tooLarge = error.status === 413;
  res.setHeader("Cache-Control", "private, no-store");
  res
    .status(tooLarge ? 413 : 400)
    .json(
      tooLarge
        ? { code: "action_too_large", error: "This demo action is too large." }
        : { code: "invalid_json", error: "Invalid JSON action." },
    );
};
router.use(parseError);

export default router;
