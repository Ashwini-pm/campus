// Pushes a lead to the Sunstone Lead Push API.
// Called fire-and-forget from the client after Step 1 of the lead form.
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const SUNSTONE_URL = "https://hub-console-api.sunstone.in/lead/leadPush";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const token = Deno.env.get("SUNSTONE_API_TOKEN");
    if (!token) {
      console.error("SUNSTONE_API_TOKEN is not configured");
      return new Response(
        JSON.stringify({ ok: false, error: "Sunstone token not configured" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const body = await req.json().catch(() => ({}));
    const {
      fullName,
      phone,
      email,
      program,
      state,
      city,
      campus,
      utmSource,
      utmMedium,
      utmCampaign,
      utmTerm,
      utmContent,
    } = body ?? {};

    if (!phone) {
      return new Response(
        JSON.stringify({ ok: false, error: "phone is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const payload: Record<string, unknown> = {
      mobile: String(phone),
      email: email ?? "",
      name: fullName ?? "",
      program: program || "BBA",
      utm_source: utmSource || "direct",
      utm_medium: utmMedium || "organic",
      utm_campaign: utmCampaign || "none",
      utm_term: utmTerm || "",
      utm_content: utmContent || "",
      campus: campus != null ? String(campus) : "",
      city: city ?? "",
      state: state ?? "",
      preferred_language: "English",
      program_offering_type: "FLAGSHIP",
    };

    const res = await fetch(SUNSTONE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const text = await res.text();
    let json: unknown = null;
    try { json = JSON.parse(text); } catch {}
    console.log("Sunstone leadPush response", res.status, text);

    return new Response(
      JSON.stringify({ ok: res.ok, status: res.status, response: json ?? text }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    console.error("push-lead-to-sunstone error:", err);
    return new Response(
      JSON.stringify({ ok: false, error: String(err) }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
