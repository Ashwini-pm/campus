import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface SaveLeadRequest {
  fullName: string;
  phone: string;
  email?: string;
  program: string;
  state: string;
  highestQualification?: string;
  class10Percentage?: string;
  class10Cgpa?: string;
  class12Percentage?: string;
  yearOfQualification?: string;
  assignedCity?: string;
  assignedCampusId?: number;
  assignedCampusName?: string;
  userCity?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
}

function validate(body: any): { ok: true; data: SaveLeadRequest } | { ok: false; error: string } {
  if (!body || typeof body !== "object") return { ok: false, error: "Invalid request body" };
  const {
    fullName,
    phone,
    email,
    program,
    state,
    highestQualification,
    class10Percentage,
    class10Cgpa,
    class12Percentage,
    yearOfQualification,
    assignedCity,
    assignedCampusId,
    assignedCampusName,
    userCity,
    utmSource,
    utmMedium,
    utmCampaign,
  } = body;
  if (typeof fullName !== "string" || fullName.trim().length < 2)
    return { ok: false, error: "Invalid full name" };
  if (typeof phone !== "string" || !/^\d{10}$/.test(phone))
    return { ok: false, error: "Phone must be 10 digits" };
  if (typeof program !== "string" || program.trim() === "")
    return { ok: false, error: "Program is required" };
  if (typeof state !== "string" || state.trim() === "")
    return { ok: false, error: "State is required" };
  if (email !== undefined && email !== null && email !== "") {
    if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return { ok: false, error: "Invalid email" };
  }
  return {
    ok: true,
    data: {
      fullName: fullName.trim(),
      phone,
      email: email ? String(email).toLowerCase().trim() : undefined,
      program: program.trim(),
      state: state.trim(),
      highestQualification:
        typeof highestQualification === "string" ? highestQualification.trim() : undefined,
      class10Percentage:
        typeof class10Percentage === "string" ? class10Percentage.trim() : undefined,
      class10Cgpa: typeof class10Cgpa === "string" ? class10Cgpa.trim() : undefined,
      class12Percentage:
        typeof class12Percentage === "string" ? class12Percentage.trim() : undefined,
      yearOfQualification:
        typeof yearOfQualification === "string" ? yearOfQualification.trim() : undefined,
      assignedCity: typeof assignedCity === "string" ? assignedCity.trim() : undefined,
      assignedCampusId:
        typeof assignedCampusId === "number" && Number.isFinite(assignedCampusId)
          ? assignedCampusId
          : undefined,
      assignedCampusName:
        typeof assignedCampusName === "string" ? assignedCampusName.trim() : undefined,
      userCity: typeof userCity === "string" ? userCity.trim() : undefined,
      utmSource: typeof utmSource === "string" ? normalizeUtmSource(utmSource.trim().slice(0, 200)) : undefined,
      utmMedium: typeof utmMedium === "string" ? utmMedium.trim().slice(0, 200) : undefined,
      utmCampaign: typeof utmCampaign === "string" ? utmCampaign.trim().slice(0, 200) : undefined,
    },
  };
}

// Map raw UTM source values coming from campaign links to their display label.
// e.g. Instagram auto-DM traffic tagged with `sp_auto_dm` should show as "Influencers"
// everywhere (admin panel, Sunstone CRM, Google Sheet).
function normalizeUtmSource(value: string): string {
  if (!value) return value;
  if (value.trim().toLowerCase() === "sp_auto_dm") return "Influencers";
  return value;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const body = await req.json();
    const parsed = validate(body);
    if (!parsed.ok) {
      return new Response(JSON.stringify({ error: parsed.error }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Dedup: look up an existing lead by phone (or email).
    // One real person = one row. Repeat submissions just bump the counter.
    const phone = parsed.data.phone;
    const email = parsed.data.email ?? "";

    let existingQuery = supabase
      .from("leads")
      .select("id, phone, email, registration_attempts, payment_status")
      .or(
        email
          ? `phone.eq.${phone},email.eq.${email}`
          : `phone.eq.${phone}`,
      )
      .order("created_at", { ascending: true })
      .limit(1);

    const { data: existingRows, error: lookupErr } = await existingQuery;
    if (lookupErr) {
      console.error("Lead lookup failed:", lookupErr);
      return new Response(JSON.stringify({ error: "Failed to save lead" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const existing =
      existingRows?.find((row) => row.phone === phone) ??
      existingRows?.find((row) => email && String(row.email ?? "").toLowerCase() === email) ??
      existingRows?.[0];

    if (existing) {
      // Update profile fields with the latest submission but DO NOT
      // touch counsellor assignment, amount, or payment status.
      const updatePayload: Record<string, unknown> = {
        full_name: parsed.data.fullName,
        phone: parsed.data.phone,
        email: email || undefined,
        program: parsed.data.program,
        state: parsed.data.state,
        highest_qualification: parsed.data.highestQualification ?? null,
        class_10_percentage: parsed.data.class10Percentage ?? null,
        class_10_cgpa: parsed.data.class10Cgpa ?? null,
        class_12_percentage: parsed.data.class12Percentage ?? null,
        year_of_qualification: parsed.data.yearOfQualification ?? null,
        assigned_city: parsed.data.assignedCity ?? null,
        assigned_campus_id: parsed.data.assignedCampusId ?? null,
        assigned_campus_name: parsed.data.assignedCampusName ?? null,
        user_city: parsed.data.userCity ?? null,
        utm_source: parsed.data.utmSource ?? null,
        utm_medium: parsed.data.utmMedium ?? null,
        utm_campaign: parsed.data.utmCampaign ?? null,
        lead_source_category: parsed.data.utmSource ?? null,
        registration_attempts: (existing.registration_attempts ?? 1) + 1,
        last_registered_at: new Date().toISOString(),
      };
      // Strip undefined so we don't blank out email when not provided
      Object.keys(updatePayload).forEach(
        (k) => updatePayload[k] === undefined && delete updatePayload[k],
      );

      const { error: updErr } = await supabase
        .from("leads")
        .update(updatePayload)
        .eq("id", existing.id);

      if (updErr) {
        console.error("Lead update failed:", updErr);
        return new Response(JSON.stringify({ error: "Failed to save lead" }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      return new Response(
        JSON.stringify({ leadId: existing.id, duplicate: true }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const { data: lead, error } = await supabase
      .from("leads")
      .insert({
        full_name: parsed.data.fullName,
        phone: parsed.data.phone,
        email: parsed.data.email ?? "",
        program: parsed.data.program,
        state: parsed.data.state,
        highest_qualification: parsed.data.highestQualification ?? null,
        class_10_percentage: parsed.data.class10Percentage ?? null,
        class_10_cgpa: parsed.data.class10Cgpa ?? null,
        class_12_percentage: parsed.data.class12Percentage ?? null,
        year_of_qualification: parsed.data.yearOfQualification ?? null,
        assigned_city: parsed.data.assignedCity ?? null,
        assigned_campus_id: parsed.data.assignedCampusId ?? null,
        assigned_campus_name: parsed.data.assignedCampusName ?? null,
        user_city: parsed.data.userCity ?? null,
        utm_source: parsed.data.utmSource ?? null,
        utm_medium: parsed.data.utmMedium ?? null,
        utm_campaign: parsed.data.utmCampaign ?? null,
        lead_source_category: parsed.data.utmSource ?? null,
        amount: 50000,
        payment_status: "pending",
        registration_attempts: 1,
        last_registered_at: new Date().toISOString(),
      })
      .select("id")
      .single();

    if (error || !lead) {
      console.error("Lead insert failed:", error);
      return new Response(JSON.stringify({ error: "Failed to save lead" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ leadId: lead.id, duplicate: false }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("save-lead error:", err);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
