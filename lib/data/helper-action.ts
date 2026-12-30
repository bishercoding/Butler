"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { askHelper, DEFAULT_MODEL, type HelperResult, REQUEST_MAX } from "../ai/booking-helper";
import { kuwaitDate } from "../rules/dates";
import { getSettings } from "./index";
import { publicDatabase } from "./supabase";

type Result = HelperResult | { ok: false; reason: "too-many" };

export async function understandRequest(request: string): Promise<Result> {
  const key = process.env.OPENROUTER_API_KEY;
  const text = String(request).trim().slice(0, REQUEST_MAX);
  if (!key) return { ok: false, reason: "failed" };
  if (!text) return { ok: false, reason: "unclear" };

  const today = kuwaitDate(new Date());
  // Count requests per visitor without saving their IP address.
  const address = (await headers()).get("x-real-ip") ?? "unknown";
  const visitor = createHash("sha256").update(`${today} ${key} ${address}`).digest("hex");
  const { data: allowed, error } = await publicDatabase.rpc("use_assistant", { p_visitor: visitor });
  if (error) return { ok: false, reason: "failed" };
  if (!allowed) return { ok: false, reason: "too-many" };

  const { startTimes } = await getSettings();
  return askHelper(text, { key, model: process.env.OPENROUTER_MODEL || DEFAULT_MODEL, today, startTimes });
}
