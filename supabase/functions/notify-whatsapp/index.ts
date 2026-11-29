import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
const corsHeaders = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: corsHeaders });
  try {
    const body = await req.json();
    const { client_name, client_phone, service_name, starts_at } = body || {};
    if (![client_name, client_phone, service_name, starts_at].every((v) => typeof v === "string" && v.trim())) return new Response(JSON.stringify({ error: "Missing booking details" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    const token = Deno.env.get("WHATSAPP_ACCESS_TOKEN");
    const phoneId = Deno.env.get("WHATSAPP_PHONE_NUMBER_ID");
    const recipient = Deno.env.get("WHATSAPP_TO") || "34643193190";
    if (!token || !phoneId) return new Response(JSON.stringify({ error: "WhatsApp Cloud API secrets are not configured" }), { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    const when = new Intl.DateTimeFormat("es-ES", { timeZone: "Europe/Madrid", dateStyle: "medium", timeStyle: "short" }).format(new Date(starts_at));
    const message = `Nueva reserva YARO BARBERIA\nCliente: ${client_name}\nTeléfono: ${client_phone}\nServicio: ${service_name}\nFecha/hora: ${when}\nEstado: Pendiente`;
    const response = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ messaging_product: "whatsapp", recipient_type: "individual", to: recipient, type: "text", text: { body: message } }) });
    const result = await response.json();
    if (!response.ok) return new Response(JSON.stringify({ error: "WhatsApp API error", details: result }), { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (_error) { return new Response(JSON.stringify({ error: "Invalid request" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }); }
});