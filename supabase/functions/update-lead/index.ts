import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface UpdateLeadRequest {
  leadId: string;
  phone: string;
  email?: string;
  highestQualification?: string;
  class10Percentage?: string;
  class10Cgpa?: string;
  class12Percentage?: string;
  yearOfQualification?: string;
  couponCode?: string;
  markRegistered?: boolean;
  class10Year?: string;
  class12Year?: string;
  class12Stream?: string;
  parentRelation?: string;
  parentName?: string;
  parentPhone?: string;
  preferredCity1?: string;
  preferredCity2?: string;
}

function validate(body: any): { ok: true; data: UpdateLeadRequest } | { ok: false; error: string } {
  if (!body || typeof body !== "object") return { ok: false, error: "Invalid request body" };
  const {
    leadId,
    phone,
    email,
    highestQualification,
    class10Percentage,
    class10Cgpa,
    class12Percentage,
    yearOfQualification,
    couponCode,
    markRegistered,
    class10Year,
    class12Year,
    class12Stream,
    parentRelation,
    parentName,
    parentPhone,
    preferredCity1,
    preferredCity2,
  } = body;
  if (typeof leadId !== "string" || leadId.trim() === "")
    return { ok: false, error: "leadId is required" };
  if (typeof phone !== "string" || !/^\d{10}$/.test(phone))
    return { ok: false, error: "Valid phone is required" };
  if (email !== undefined && email !== null && email !== "") {
    if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return { ok: false, error: "Invalid email" };
  }
  return {
    ok: true,
    data: {
      leadId: leadId.trim(),
      phone,
      email: email ? String(email).toLowerCase().trim() : undefined,
      highestQualification:
        typeof highestQualification === "string" ? highestQualification.trim() : undefined,
      class10Percentage:
        typeof class10Percentage === "string" ? class10Percentage.trim() : undefined,
      class10Cgpa: typeof class10Cgpa === "string" ? class10Cgpa.trim() : undefined,
      class12Percentage:
        typeof class12Percentage === "string" ? class12Percentage.trim() : undefined,
      yearOfQualification:
        typeof yearOfQualification === "string" ? yearOfQualification.trim() : undefined,
      couponCode:
        typeof couponCode === "string" ? couponCode.trim().slice(0, 64) : undefined,
      markRegistered: markRegistered === true,
      class10Year: typeof class10Year === "string" ? class10Year.trim() : undefined,
      class12Year: typeof class12Year === "string" ? class12Year.trim() : undefined,
      class12Stream: typeof class12Stream === "string" ? class12Stream.trim() : (typeof body.class12Subject === "string" ? body.class12Subject.trim() : undefined),
      parentRelation: typeof parentRelation === "string" ? parentRelation.trim() : undefined,
      parentName: typeof parentName === "string" ? parentName.trim() : undefined,
      parentPhone: typeof parentPhone === "string" ? parentPhone.trim() : undefined,
      preferredCity1: typeof preferredCity1 === "string" ? preferredCity1.trim() : undefined,
      preferredCity2: typeof preferredCity2 === "string" ? preferredCity2.trim() : undefined,
    },
  };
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

    // Cross-check: lead must belong to this phone
    const { data: leadRow, error: leadFetchErr } = await supabase
      .from("leads")
      .select("id, phone, email")
      .eq("id", parsed.data.leadId)
      .maybeSingle();
    const submittedEmail = parsed.data.email ?? "";
    const emailMatches =
      submittedEmail !== "" &&
      String(leadRow?.email ?? "").toLowerCase() === submittedEmail;
    if (leadFetchErr || !leadRow || (leadRow.phone !== parsed.data.phone && !emailMatches)) {
      return new Response(JSON.stringify({ error: "Lead not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const update: Record<string, unknown> = {};
    if (leadRow.phone !== parsed.data.phone && emailMatches) update.phone = parsed.data.phone;
    if (parsed.data.email) update.email = parsed.data.email;
    if (parsed.data.highestQualification !== undefined)
      update.highest_qualification = parsed.data.highestQualification || null;
    if (parsed.data.class10Percentage !== undefined)
      update.class_10_percentage = parsed.data.class10Percentage || null;
    if (parsed.data.class10Cgpa !== undefined)
      update.class_10_cgpa = parsed.data.class10Cgpa || null;
    if (parsed.data.class12Percentage !== undefined)
      update.class_12_percentage = parsed.data.class12Percentage || null;
    if (parsed.data.yearOfQualification !== undefined)
      update.year_of_qualification = parsed.data.yearOfQualification || null;
    if (parsed.data.couponCode !== undefined)
      update.coupon_code = parsed.data.couponCode || null;
    if (parsed.data.markRegistered) {
      update.amount = 0;
      update.payment_status = "paid";
      update.paid_at = new Date().toISOString();
    }
    if (parsed.data.class10Year !== undefined)
      update.class_10_year = parsed.data.class10Year || null;
    if (parsed.data.class12Year !== undefined)
      update.class_12_year = parsed.data.class12Year || null;
    if (parsed.data.class12Stream !== undefined)
      update.class_12_stream = parsed.data.class12Stream || null;
    if (parsed.data.parentRelation !== undefined)
      update.parent_relation = parsed.data.parentRelation || null;
    if (parsed.data.parentName !== undefined)
      update.parent_name = parsed.data.parentName || null;
    if (parsed.data.parentPhone !== undefined)
      update.parent_phone = parsed.data.parentPhone || null;
    if (parsed.data.preferredCity1 !== undefined)
      update.preferred_city_1 = parsed.data.preferredCity1 || null;
    if (parsed.data.preferredCity2 !== undefined)
      update.preferred_city_2 = parsed.data.preferredCity2 || null;

    const { error } = await supabase
      .from("leads")
      .update(update)
      .eq("id", parsed.data.leadId);

    if (error) {
      console.error("Lead update failed:", error);
      return new Response(JSON.stringify({ error: "Failed to update lead" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("update-lead error:", err);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});