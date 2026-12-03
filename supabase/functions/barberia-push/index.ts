import { createClient } from "npm:@supabase/supabase-js@2.86.0";
import webpush from "npm:web-push@3.6.7";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const secretKeys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || secretKeys.default;
if (!SUPABASE_URL || !SERVICE_KEY) throw new Error("Supabase server credentials are missing");
const admin = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const corsHeaders = {
  "Access-Control-Allow-Origin": "https://ulichigor.github.io",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};
function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}
function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
async function getConfig() {
  const { data, error } = await admin.rpc("get_barberia_push_secrets");
  if (error) throw error;
  const row = Array.isArray(data) ? data[0] : data;
  if (!row?.hook_secret) throw new Error("Push hook secret is not configured");
  return row as { hook_secret: string; vapid_private_key: string | null; vapid_public_key: string | null };
}
function base64Url(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
async function ensureVapidKeys() {
  let config = await getConfig();
  if (config.vapid_private_key && config.vapid_public_key) return config;
  const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const publicBytes = new Uint8Array(await crypto.subtle.exportKey("raw", pair.publicKey));
  const privateJwk = await crypto.subtle.exportKey("jwk", pair.privateKey);
  if (!privateJwk.d) throw new Error("Could not export VAPID private key");
  const { error } = await admin.rpc("store_barberia_vapid_keys", {
    p_public_key: base64Url(publicBytes),
    p_private_key: privateJwk.d,
  });
  if (error) throw error;
  config = await getConfig();
  if (!config.vapid_private_key || !config.vapid_public_key) throw new Error("VAPID key storage did not complete");
  return config;
}
const localeMap: Record<string, string> = { uk: "uk-UA", ru: "ru-RU", es: "es-ES", en: "en-GB" };
function appointmentDate(iso: string, language: string) {
  return new Intl.DateTimeFormat(localeMap[language] || "es-ES", {
    timeZone: "Europe/Kyiv", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit",
  }).format(new Date(iso));
}
function messageFor(kind: string, language: string, serviceName: string, startsAt: string) {
  const when = appointmentDate(startsAt, language);
  const service = serviceName || "YARO";
  const messages: Record<string, Record<string, { title: string; body: string }>> = {
    confirmed: {
      uk: { title: "Запис підтверджено", body: `Ваш запис на «${service}» підтверджено: ${when}.` },
      ru: { title: "Запись подтверждена", body: `Ваша запись на «${service}» подтверждена: ${when}.` },
      es: { title: "Cita confirmada", body: `Tu cita de «${service}» está confirmada: ${when}.` },
      en: { title: "Appointment confirmed", body: `Your «${service}» appointment is confirmed: ${when}.` },
    },
    rescheduled: {
      uk: { title: "Час запису змінено", body: `Ваш запис перенесено на ${when}.` },
      ru: { title: "Время записи изменено", body: `Ваша запись перенесена на ${when}.` },
      es: { title: "Cita reprogramada", body: `Tu cita se ha cambiado a ${when}.` },
      en: { title: "Appointment rescheduled", body: `Your appointment has moved to ${when}.` },
    },
    cancelled: {
      uk: { title: "Запис скасовано", body: `Ваш запис на «${service}» скасовано. Зв’яжіться з майстром, якщо потрібен новий час.` },
      ru: { title: "Запись отменена", body: `Ваша запись на «${service}» отменена. Свяжитесь с мастером, чтобы выбрать новое время.` },
      es: { title: "Cita cancelada", body: `Tu cita de «${service}» ha sido cancelada. Contacta con el barbero para elegir otra hora.` },
      en: { title: "Appointment cancelled", body: `Your «${service}» appointment was cancelled. Contact the barber to choose another time.` },
    },
    test: {
      uk: { title: "Тест BARBERIA", body: "Тест успішний! Push-сповіщення BARBERIA працюють на цьому пристрої." },
      ru: { title: "Тест BARBERIA", body: "Тест успешен! Push-уведомления BARBERIA работают на этом устройстве." },
      es: { title: "Prueba BARBERIA", body: "¡Prueba correcta! Las notificaciones push de BARBERIA funcionan en este dispositivo." },
      en: { title: "BARBERIA test", body: "Test successful! BARBERIA push notifications are working on this device." },
    },
    reminder: {
      uk: { title: "Нагадування про стрижку", body: `Нагадуємо: ваш запис на «${service}» завтра о ${when}.` },
      ru: { title: "Напоминание о стрижке", body: `Напоминаем: ваша запись на «${service}» завтра в ${when}.` },
      es: { title: "Recordatorio de tu cita", body: `Te recordamos tu cita de «${service}»: mañana a las ${when}.` },
      en: { title: "Appointment reminder", body: `Reminder: your «${service}» appointment is tomorrow at ${when}.` },
    },
  };
  return messages[kind]?.[language] || messages[kind]?.es || messages.confirmed.es;
}
async function sendToUser(userId: string, kind: string, startsAt: string, serviceId: string) {
  const { data: subscriptions, error } = await admin.from("barber_push_subscriptions")
    .select("id, endpoint, p256dh, auth, language").eq("user_id", userId);
  if (error) throw error;
  if (!subscriptions?.length) return { sent: 0, expired: 0 };
  const { data: service } = await admin.from("barber_services").select("name").eq("id", serviceId).maybeSingle();
  const serviceName = service?.name || "YARO";
  let sent = 0, expired = 0;
  for (const subscription of subscriptions) {
    const message = messageFor(kind, subscription.language || "es", serviceName, startsAt);
    try {
      await webpush.sendNotification(
        { endpoint: subscription.endpoint, keys: { p256dh: subscription.p256dh, auth: subscription.auth } },
        JSON.stringify({ ...message, url: "/BARBERIA/#/account", tag: `barberia-${kind}-${crypto.randomUUID()}` }),
        { TTL: 86400 },
      );
      sent++;
    } catch (error) {
      const statusCode = Number((error as { statusCode?: number })?.statusCode || 0);
      if (statusCode === 404 || statusCode === 410) {
        await admin.from("barber_push_subscriptions").delete().eq("id", subscription.id);
        expired++;
      } else console.error("BARBERIA push delivery failed", { statusCode, message: String(error) });
    }
  }
  return { sent, expired };
}
async function sendTestToUser(userId: string) {
  const { data: subscriptions, error } = await admin.from("barber_push_subscriptions")
    .select("id, endpoint, p256dh, auth").eq("user_id", userId);
  if (error) throw error;
  if (!subscriptions?.length) return { sent: 0, expired: 0 };
  let sent = 0, expired = 0;
  for (const subscription of subscriptions) {
    try {
      await webpush.sendNotification(
        { endpoint: subscription.endpoint, keys: { p256dh: subscription.p256dh, auth: subscription.auth } },
        JSON.stringify({ title: "BARBERIA YARO", body: "Тест успішний! Push-сповіщення BARBERIA працюють на цьому пристрої.", url: "/BARBERIA/#/account", tag: "barberia-test-" + crypto.randomUUID() }),
        { TTL: 60 },
      );
      sent++;
    } catch (error) {
      const statusCode = Number((error as { statusCode?: number })?.statusCode || 0);
      if (statusCode === 404 || statusCode === 410) {
        await admin.from("barber_push_subscriptions").delete().eq("id", subscription.id);
        expired++;
      } else {
        console.error("BARBERIA test push delivery failed", { statusCode, message: String(error) });
        throw error;
      }
    }
  }
  return { sent, expired };
}
async function handleReminders() {
  const { data: reminders, error } = await admin.rpc("claim_barberia_push_reminders");
  if (error) throw error;
  let sent = 0;
  for (const reminder of reminders || []) {
    const result = await sendToUser(reminder.user_id, "reminder", reminder.starts_at, reminder.service_id);
    sent += result.sent;
  }
  return { claimed: reminders?.length || 0, sent };
}
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const body = await req.json();
    if (body?.action === "test") {
      const authorization = req.headers.get("Authorization") || "";
      const token = authorization.replace(/^Bearer\s+/i, "");
      if (!token) return json({ error: "Authentication required" }, 401);
      const { data: authData, error: authError } = await admin.auth.getUser(token);
      if (authError || !authData.user || authData.user.is_anonymous) return json({ error: "Authentication required" }, 401);
      const config = await ensureVapidKeys();
      webpush.setVapidDetails("mailto:ulichigor55@gmail.com", config.vapid_public_key, config.vapid_private_key);
      const result = await sendTestToUser(authData.user.id);
      if (!result.sent) return json({ error: "No active push subscription found for this account" }, 409);
      return json({ ok: true, ...result });
    }
    if (body?.action === "public-key") {
      const authorization = req.headers.get("Authorization") || "";
      const token = authorization.replace(/^Bearer\s+/i, "");
      if (!token) return json({ error: "Authentication required" }, 401);
      const { data: authData, error: authError } = await admin.auth.getUser(token);
      if (authError || !authData.user || authData.user.is_anonymous) return json({ error: "Authentication required" }, 401);
      const config = await ensureVapidKeys();
      return json({ publicKey: config.vapid_public_key });
    }
    const config = await getConfig();
    const suppliedSecret = req.headers.get("x-barberia-push-secret") || "";
    if (!suppliedSecret || !safeEqual(suppliedSecret, config.hook_secret)) return json({ error: "Unauthorized" }, 401);
    if (!config.vapid_private_key || !config.vapid_public_key) return json({ error: "VAPID keys are not initialized" }, 503);
    webpush.setVapidDetails("mailto:ulichigor55@gmail.com", config.vapid_public_key, config.vapid_private_key);
    if (body?.kind === "reminders") return json(await handleReminders());
    const allowedKinds = new Set(["confirmed", "rescheduled", "cancelled", "test"]);
    if (!allowedKinds.has(body?.kind) || !body?.user_id || !body?.starts_at) return json({ error: "Invalid event payload" }, 400);
    const result = await sendToUser(body.user_id, body.kind, body.starts_at, body.service_id || "");
    return json({ ok: true, ...result });
  } catch (error) {
    console.error("BARBERIA push function error:", error);
    return json({ error: "Push processing failed" }, 500);
  }
});
