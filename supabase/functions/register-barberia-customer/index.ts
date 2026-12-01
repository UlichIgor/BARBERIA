import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "https://ulichigor.github.io",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status, headers: cors });

async function sha256(value: string) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.headers.get("origin") !== "https://ulichigor.github.io") return json(403, { error: "origin_not_allowed" });
  if (req.method !== "POST") return json(405, { error: "method_not_allowed" });

  try {
    const url = Deno.env.get("SUPABASE_URL");
    const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_SECRET_KEY");
    if (!url || !key) return json(500, { error: "server_not_configured" });

    const body = await req.json();
    const phone = String(body?.phone ?? "").trim();
    const password = String(body?.password ?? "");
    if (!/^\+[1-9]\d{7,14}$/.test(phone)) return json(400, { error: "invalid_phone" });
    if (!/^[A-HJ-NP-Z2-9]{20}$/.test(password)) return json(400, { error: "invalid_access_code" });

    const forwarded = req.headers.get("cf-connecting-ip") ?? req.headers.get("x-real-ip") ?? "unknown";
    const ipHash = await sha256(forwarded);
    const admin = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
    const { data: allowed, error: limitError } = await admin.rpc("consume_barber_customer_registration_limit", { p_ip_hash: ipHash });
    if (limitError) {
      console.error("registration rate limit error", limitError);
      return json(503, { error: "temporarily_unavailable" });
    }
    if (allowed !== true) return json(429, { error: "too_many_attempts" });

    const { error } = await admin.auth.admin.createUser({
      phone,
      password,
      phone_confirm: true,
      user_metadata: { account_type: "barberia_customer" },
    });
    if (error) {
      console.warn("customer registration rejected", error.message);
      return json(409, { error: "account_exists_or_could_not_be_created" });
    }
    return json(201, { ok: true });
  } catch (error) {
    console.error("customer registration failed", error);
    return json(400, { error: "invalid_request" });
  }
});
