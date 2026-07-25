import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, Users, Loader2, ArrowRight, ArrowLeft, CheckCircle2, Gift, PartyPopper } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { getCampusForState, MAPPED_STATES } from "@/lib/stateCampusMap";
import { getCitiesForState } from "@/lib/stateCityMap";
import { captureBbaLead, type BbaLeadSource } from "@/integrations/bba/capture";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";

const PROGRAM = "BBA";

const INDIAN_STATES = MAPPED_STATES;

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 20 }, (_, i) => String(CURRENT_YEAR + 2 - i));

const CLASS_12_SUBJECTS = ["Arts", "Humanities", "Commerce", "PCM", "PCMB"];

type Step = 1 | 2 | 3;

const PREFERRED_CITIES = [
  "Sonipat",
  "Ghaziabad",
  "Indore",
  "Bhopal",
  "Mohali",
  "Dehradun",
  "Bengaluru",
  "Jaipur",
  "Guwahati",
  "Palwal",
];

const LeadForm = ({ leadSource = "registration" }: { leadSource?: BbaLeadSource }) => {
  const [step, setStep] = useState<Step>(1);
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    program: PROGRAM,
    state: "",
    city: "",
    email: "",
    class12: "",
    class12Subject: "",
    class12Year: "",
    class10: "",
    class10Cgpa: "",
    class10Year: "",
    parentRelation: "Father" as "Father" | "Mother" | "Guardian",
    parentName: "",
    parentPhone: "",
    preferredCity1: "",
    preferredCity2: "",
  });
  const [class10Mode, setClass10Mode] = useState<"percentage" | "cgpa">("percentage");
  const [class12Mode, setClass12Mode] = useState<"percentage" | "appearing">("percentage");
  const [leadId, setLeadId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [savingLead, setSavingLead] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [redirectCountdown, setRedirectCountdown] = useState(5);

  // Reset the entire form to a fresh Step 1 state
  const resetForm = () => {
    setFormData({
      fullName: "",
      phone: "",
      program: PROGRAM,
      state: "",
      city: "",
      email: "",
      class12: "",
      class12Subject: "",
      class12Year: "",
      class10: "",
      class10Cgpa: "",
      class10Year: "",
      parentRelation: "Father",
      parentName: "",
      parentPhone: "",
      preferredCity1: "",
      preferredCity2: "",
    });
    setClass10Mode("percentage");
    setClass12Mode("percentage");
    setLeadId(null);
    leadIdRef.current = null;
    setLoading(false);
    setSavingLead(false);
    savingLeadRef.current = false;
    setStep(1);
  };

  // Auto-close popup, reset form, and reopen Step 1 after 5 seconds
  useEffect(() => {
    if (!showSuccess) {
      setRedirectCountdown(5);
      return;
    }
    setRedirectCountdown(5);
    const tick = setInterval(() => {
      setRedirectCountdown((c) => (c > 0 ? c - 1 : 0));
    }, 1000);
    const close = setTimeout(() => {
      setShowSuccess(false);
      resetForm();
      // Smooth scroll back to the beginning of Step 1
      requestAnimationFrame(() => {
        const el = document.getElementById("apply");
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      });
    }, 5000);
    return () => {
      clearInterval(tick);
      clearTimeout(close);
    };
  }, [showSuccess]);
  const leadIdRef = useRef<string | null>(null);
  const savingLeadRef = useRef(false);
  const sunstoneRef = useRef<{ ok?: boolean; status?: number; response?: unknown } | null>(null);

  useEffect(() => {
    leadIdRef.current = leadId;
  }, [leadId]);
  useEffect(() => {
    savingLeadRef.current = savingLead;
  }, [savingLead]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    setFormData((prev) => {
      // Reset city whenever state changes
      if (e.target.name === "state") {
        return { ...prev, state: e.target.value, city: "" };
      }
      return { ...prev, [e.target.name]: e.target.value };
    });
  };

  const readRegistrationUtm = () => {
    const urlParams = new URLSearchParams(window.location.search);
    const readUtm = (key: string, fallback: string) => {
      const fromUrl = urlParams.get(key);
      if (fromUrl) {
        try { sessionStorage.setItem(key, fromUrl); } catch {}
        return fromUrl;
      }
      try {
        const stored = sessionStorage.getItem(key);
        if (stored) return stored;
      } catch {}
      return fallback;
    };

    return {
      utmSource: readUtm("utm_source", "direct"),
      utmMedium: readUtm("utm_medium", "organic"),
      utmCampaign: readUtm("utm_campaign", "none"),
      utmTerm: readUtm("utm_term", ""),
      utmContent: readUtm("utm_content", ""),
    };
  };

  const saveLeadDetails = async () => {
    const campusMapping = getCampusForState(formData.state);
    if (!campusMapping) {
      throw new Error("Please select a valid state");
    }

    const { utmCampaign, utmMedium, utmSource } = readRegistrationUtm();
    const { data, error } = await supabase.functions.invoke("save-lead", {
      body: {
        fullName: formData.fullName.trim(),
        phone: formData.phone,
        email: formData.email.toLowerCase().trim(),
        program: PROGRAM,
        state: formData.state,
        assignedCity: campusMapping.city,
        assignedCampusId: campusMapping.campusId,
        assignedCampusName: campusMapping.campusCode,
        userCity: formData.city,
        utmCampaign,
        utmMedium,
        utmSource,
      },
    });

    if (error || !data?.leadId) {
      throw new Error(data?.error || error?.message || "Could not save your details");
    }

    setLeadId(data.leadId);
    leadIdRef.current = data.leadId;
    return data.leadId as string;
  };

  // Step 1 → validate, advance instantly, save lead in background
  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.fullName.trim().length < 2) {
      toast.error("Please enter your full name");
      return;
    }
    if (!/^\d{10}$/.test(formData.phone)) {
      toast.error("Please enter a valid 10-digit phone number");
      return;
    }
    if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      toast.error("Please enter a valid email address");
      return;
    }
    if (!formData.state) {
      toast.error("Please select your state");
      return;
    }
    if (!formData.city) {
      toast.error("Please select your city");
      return;
    }
    const campusMapping = getCampusForState(formData.state);
    if (!campusMapping) {
      toast.error("Please select a valid state");
      return;
    }

    // Advance instantly for snappy UX
    setStep(2);

    // Notify listeners (LeadFormModal in brochure/prepkit mode) that Step 1 succeeded.
    try {
      window.dispatchEvent(new CustomEvent("lead-form-step1-complete"));
    } catch (_) {}


    // Fire-and-forget: push lead to Sunstone Lead Push API (via secure edge function)
    // Read UTMs from URL first; fall back to sessionStorage (persisted on first landing);
    // finally fall back to defaults so the admin panel / Sheet / CRM never show blanks.
    const { utmSource, utmMedium, utmCampaign, utmTerm, utmContent } = readRegistrationUtm();
    supabase.functions
      .invoke("push-lead-to-sunstone", {
        body: {
          fullName: formData.fullName.trim(),
          phone: formData.phone,
          email: formData.email.toLowerCase().trim(),
          program: PROGRAM,
          state: formData.state,
          city: campusMapping.city,
          campus: campusMapping.campusId,
          utmCampaign,
          utmMedium,
          utmSource,
          utmTerm,
          utmContent,
        },
      })
      .then(({ data, error }) => {
        if (error) {
          console.error("Sunstone push failed:", error);
        } else {
          console.log("Sunstone push result:", data);
          // Stash the CRM response and mirror it into bba (captures the
          // student/user id once we know the field). Fire-and-forget.
          sunstoneRef.current = data ?? null;
          captureBbaLead({
            leadSource,
            phone: formData.phone,
            sunstoneResponse: (data as { response?: unknown })?.response ?? data,
            sunstoneStatus: (data as { status?: number })?.status,
          });
        }
      })
      .catch((err) => console.error("Sunstone push error:", err));

    // Additive, fire-and-forget: mirror this lead into the NSAT CSAT `bba` table.
    // Independent of the primary flow above — never blocks or breaks it.
    captureBbaLead({
      leadSource,
      fullName: formData.fullName.trim(),
      phone: formData.phone,
      email: formData.email.toLowerCase().trim(),
      program: PROGRAM,
      state: formData.state,
      userCity: formData.city,
      assignedCity: campusMapping.city,
      assignedCampusId: campusMapping.campusId,
      assignedCampusName: campusMapping.campusCode,
      utmSource,
      utmMedium,
      utmCampaign,
      utmTerm,
      utmContent,
    });

    // Save lead in the background — Step 2 is long enough that this finishes before submit
    setSavingLead(true);
    savingLeadRef.current = true;
    saveLeadDetails()
      .catch((err) => {
        console.error(err);
        toast.error(err?.message || "Something went wrong saving your details.");
      })
      .finally(() => {
        setSavingLead(false);
        savingLeadRef.current = false;
      });
  };

  // Step 2 → save qualification details and complete registration (no payment)
  // Step 2 → validate academic fields and advance to Step 3
  const handleNextStep2 = (e: React.FormEvent) => {
    e.preventDefault();

    let class10PercentageValue: string | undefined;
    let class10CgpaValue: string | undefined;

    if (class10Mode === "percentage") {
      const c10 = parseFloat(formData.class10);
      if (isNaN(c10) || c10 < 0 || c10 > 100) {
        toast.error("Please enter a valid Class 10 percentage (0-100)");
        return;
      }
    } else {
      const cgpa = parseFloat(formData.class10Cgpa);
      if (isNaN(cgpa) || cgpa < 0 || cgpa > 10) {
        toast.error("Class 10 CGPA must be between 0 and 10");
        return;
      }
    }

    if (!formData.class10Year) {
      toast.error("Please select Class 10 passing year");
      return;
    }

    if (class12Mode === "appearing") {
      // ok
    } else {
      const c12 = parseFloat(formData.class12);
      if (isNaN(c12) || c12 < 0 || c12 > 100) {
        toast.error("Please enter a valid Class 12 percentage, or select Pursuing");
        return;
      }
    }

    if (!formData.class12Subject) {
      toast.error("Please select your Class 12 subjects");
      return;
    }
    if (!formData.class12Year) {
      toast.error("Please select Class 12 passing year");
      return;
    }

    setStep(3);
  };

  // Step 3 → validate parent & preference details, then submit full form
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    // Recompute values from Step 2 selections
    let class10PercentageValue: string | undefined;
    let class10CgpaValue: string | undefined;
    if (class10Mode === "percentage") {
      class10PercentageValue = formData.class10;
    } else {
      class10CgpaValue = formData.class10Cgpa;
    }
    const class12Value: string =
      class12Mode === "appearing" ? "Pursuing" : formData.class12;

    // Step 3 validation
    if (formData.parentName.trim().length < 2) {
      toast.error("Please enter parent's name");
      return;
    }
    if (!/^\d{10}$/.test(formData.parentPhone)) {
      toast.error("Please enter a valid 10-digit parent contact number");
      return;
    }
    if (!formData.preferredCity1) {
      toast.error("Please select Preferred Campus City 1");
      return;
    }
    if (!formData.preferredCity2) {
      toast.error("Please select Preferred Campus City 2");
      return;
    }
    if (formData.preferredCity2 === formData.preferredCity1) {
      toast.error("Preferred Campus City 2 must be different from City 1");
      return;
    }

    // Wait briefly for background save-lead to finish if still in-flight
    if (!leadIdRef.current && savingLeadRef.current) {
      setLoading(true);
      const start = Date.now();
      while (savingLeadRef.current && Date.now() - start < 5000) {
        await new Promise((r) => setTimeout(r, 100));
      }
    }
    let currentLeadId = leadIdRef.current;
    if (!currentLeadId) {
      setLoading(true);
      try {
        currentLeadId = await saveLeadDetails();
      } catch (err) {
        console.error(err);
        toast.error("Could not save your details. Please try again.");
        setLoading(false);
        return;
      }
    }

    setLoading(true);
    try {
      const updatePayload = {
        leadId: currentLeadId,
        phone: formData.phone,
        email: formData.email.toLowerCase().trim(),
        highestQualification: formData.class12Subject,
        class12Percentage: class12Value,
        class10Percentage: class10PercentageValue
          ? `${class10PercentageValue} | Year: ${formData.class10Year}`
          : `Year: ${formData.class10Year}`,
        class10Cgpa: class10CgpaValue,
        yearOfQualification: formData.class12Year,
        couponCode: "FIRST500",
        // Note: display label updated to FIRST500 in UI; backend coupon code unchanged
        markRegistered: true,
        // Step 3 fields
        parentName: formData.parentName.trim(),
        parentPhone: formData.parentPhone,
        parentRelation: formData.parentRelation,
        preferredCity1: formData.preferredCity1,
        preferredCity2: formData.preferredCity2,
        class10Year: formData.class10Year,
        class12Year: formData.class12Year,
        class12Stream: formData.class12Subject,
      };
      const submitUpdate = () => supabase.functions.invoke("update-lead", { body: updatePayload });
      let { data, error } = await submitUpdate();
      if (error) {
        await new Promise((r) => setTimeout(r, 800));
        ({ data, error } = await submitUpdate());
      }
      if (error) {
        console.error("update-lead failed:", error);
        toast.error(data?.error || "Could not complete registration. Please try again.");
        return;
      }
      setShowSuccess(true);

      // Additive, fire-and-forget: mirror the completed registration into `bba`.
      captureBbaLead({
        leadSource,
        fullName: formData.fullName.trim(),
        phone: formData.phone,
        email: formData.email.toLowerCase().trim(),
        program: PROGRAM,
        state: formData.state,
        userCity: formData.city,
        highestQualification: formData.class12Subject,
        class10Percentage: class10PercentageValue,
        class10Cgpa: class10CgpaValue,
        class10Year: formData.class10Year,
        class12Percentage: class12Value,
        class12Year: formData.class12Year,
        class12Stream: formData.class12Subject,
        yearOfQualification: formData.class12Year,
        parentRelation: formData.parentRelation,
        parentName: formData.parentName.trim(),
        parentPhone: formData.parentPhone,
        preferredCity1: formData.preferredCity1,
        preferredCity2: formData.preferredCity2,
        couponCode: "FIRST500",
        sunstoneResponse: sunstoneRef.current?.response ?? sunstoneRef.current ?? undefined,
        sunstoneStatus: sunstoneRef.current?.status,
        markRegistered: true,
      });

      try {
        window.dispatchEvent(new CustomEvent("lead-form-complete"));
      } catch (_) {}
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ---------- FORM (Step 1 or Step 2) ----------
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="relative rounded-2xl bg-card p-5 sm:p-6 border border-white/40 lg:border-border ring-1 ring-accent/30 lg:ring-0 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.45),0_0_0_1px_rgba(255,255,255,0.5)] lg:shadow-none"
      style={{ boxShadow: undefined }}
      id="apply"
    >
      {/* Accent gradient top strip — adds visual pop over hero */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-1.5 rounded-t-2xl bg-gradient-to-r from-accent via-primary to-accent" />
      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-4">
        <div
          className={`h-2 flex-1 rounded-full transition-colors ${
            step >= 1 ? "bg-primary" : "bg-muted"
          }`}
        />
        <div
          className={`h-2 flex-1 rounded-full transition-colors ${
            step >= 2 ? "bg-primary" : "bg-muted"
          }`}
        />
        <div
          className={`h-2 flex-1 rounded-full transition-colors ${
            step >= 3 ? "bg-primary" : "bg-muted"
          }`}
        />
      </div>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
          >
            <div className="flex items-baseline justify-between mb-4">
              <h3 className="font-display text-lg sm:text-xl font-bold text-foreground">
                Start Your Application
              </h3>
              <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                Step 1 of 3
              </span>
            </div>

            <form onSubmit={handleNext} className="space-y-3" data-react-lead-form="1">
              <input
                name="fullName"
                type="text"
                required
                placeholder="Full Name"
                aria-label="Full name"
                value={formData.fullName}
                onChange={handleChange}
                className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition"
              />
              {/* Phone */}
              <div className="space-y-1.5">
                <div className="relative flex items-stretch rounded-xl border border-input bg-background focus-within:ring-2 focus-within:ring-primary/40 transition">
                  <span className="pointer-events-none flex items-center pl-3 pr-2 text-sm font-medium text-muted-foreground select-none">
                    +91
                  </span>
                  <input
                    name="phone"
                    type="tel"
                    required
                    inputMode="numeric"
                    pattern="\d{10}"
                    placeholder="Phone number"
                    aria-label="10-digit phone number"
                    maxLength={10}
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData((p) => ({
                        ...p,
                        phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                      }))
                    }
                    className="flex-1 min-w-0 bg-transparent pl-3 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none rounded-r-xl"
                  />
                </div>

                {formData.phone.length > 0 && formData.phone.length !== 10 && (
                  <p className="text-[11px] font-semibold text-destructive ml-1">
                    Please enter a valid 10-digit phone number
                  </p>
                )}
              </div>
              <input
                name="email"
                type="email"
                required
                placeholder="Email Address"
                aria-label="Email address"
                value={formData.email}
                onChange={handleChange}
                className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition"
              />
              <select
                name="state"
                required
                value={formData.state}
                onChange={handleChange}
                className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition"
              >
                <option value="" disabled>Select State</option>
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <select
                name="city"
                required
                value={formData.city}
                onChange={handleChange}
                className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition"
              >
                <option value="" disabled>Select City</option>
                {getCitiesForState(formData.state).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              {/* Hidden program field — value is fixed to BBA */}
              <input type="hidden" name="program" value={PROGRAM} readOnly />

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl px-6 py-3 text-base font-bold text-accent-foreground transition-all hover:scale-[1.02] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-1"
                style={{ background: "var(--gradient-cta)", boxShadow: "var(--shadow-cta)" }}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" /> Saving...
                  </>
                ) : (
                  <>
                    Next <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
              <p className="text-[11px] text-muted-foreground text-center mt-1 flex items-center justify-center gap-1">
                <ShieldCheck className="w-3 h-3" /> Your details are safe with us
              </p>
            </form>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
          >
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted mb-4 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Step 1
            </button>
            <h3 className="font-display text-xl font-bold text-foreground mb-1">
              Qualification & Registration
            </h3>
            <p className="text-muted-foreground text-sm mb-5">
              Step 2 of 3 — Academic details
            </p>

            <form onSubmit={handleNextStep2} className="space-y-4" data-react-lead-form="1">
              {/* Class 10 */}
              <div className="space-y-3 rounded-xl border border-border/60 p-3 bg-muted/30">
                <label className="text-xs font-semibold text-muted-foreground">
                  Class 10 Score
                </label>
                <div className="flex gap-2">
                  {(["percentage", "cgpa"] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => {
                        setClass10Mode(mode);
                        setFormData((p) => ({ ...p, class10: "", class10Cgpa: "" }));
                      }}
                      className={`flex-1 rounded-lg px-2 py-2 text-xs font-semibold transition-colors ${
                        class10Mode === mode
                          ? "bg-primary text-primary-foreground"
                          : "bg-background text-muted-foreground hover:bg-background/80 border border-border"
                      }`}
                    >
                      {mode === "percentage" ? "Percentage" : "CGPA"}
                    </button>
                  ))}
                </div>
                {class10Mode === "percentage" ? (
                  <input
                    name="class10"
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    required
                    placeholder="Class 10 % (e.g. 85.5)"
                    value={formData.class10}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition"
                  />
                ) : (
                  <input
                    name="class10Cgpa"
                    type="number"
                    step="0.01"
                    min="0"
                    max="10"
                    required
                    placeholder="Class 10 CGPA (0-10)"
                    value={formData.class10Cgpa}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition"
                  />
                )}
                <select
                  name="class10Year"
                  required
                  value={formData.class10Year}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition"
                >
                  <option value="" disabled>Class 10 Passing Year</option>
                  {YEARS.map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>

              {/* Class 12 */}
              <div className="space-y-3 rounded-xl border border-border/60 p-3 bg-muted/30">
                <label className="text-xs font-semibold text-muted-foreground">
                  Class 12
                </label>
                <div className="flex gap-2">
                  {(["percentage", "appearing"] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => {
                        setClass12Mode(mode);
                        if (mode !== "percentage")
                          setFormData((p) => ({ ...p, class12: "" }));
                      }}
                      className={`flex-1 rounded-lg px-2 py-2 text-xs font-semibold transition-colors ${
                        class12Mode === mode
                          ? "bg-primary text-primary-foreground"
                          : "bg-background text-muted-foreground hover:bg-background/80 border border-border"
                      }`}
                    >
                      {mode === "percentage" ? "Percentage" : "Pursuing"}
                    </button>
                  ))}
                </div>
                {class12Mode === "percentage" && (
                  <input
                    name="class12"
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    required
                    placeholder="Class 12 % (e.g. 78.2)"
                    value={formData.class12}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition"
                  />
                )}
                <select
                  name="class12Subject"
                  required
                  value={formData.class12Subject}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition"
                >
                  <option value="" disabled>Class 12 Subjects</option>
                  {CLASS_12_SUBJECTS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <select
                  name="class12Year"
                  required
                  value={formData.class12Year}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition"
                >
                  <option value="" disabled>Class 12 Passing Year</option>
                  {YEARS.map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl px-6 py-3 text-base font-bold text-accent-foreground transition-all hover:scale-[1.02] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-1"
                style={{ background: "var(--gradient-cta)", boxShadow: "var(--shadow-cta)" }}
              >
                Next <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
          >
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted mb-4 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Step 2
            </button>
            <h3 className="font-display text-xl font-bold text-foreground mb-1">
              Parent & Preference Details
            </h3>
            <p className="text-muted-foreground text-sm mb-5">
              Step 3 of 3 — Parent details & college preferences
            </p>

            <form onSubmit={handleRegister} className="space-y-3" data-react-lead-form="1">
              {/* Parent Relation */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground ml-1">
                  Relation with Student
                </label>
                <div className="flex flex-wrap gap-2">
                  {(["Father", "Mother", "Guardian"] as const).map((rel) => {
                    const active = formData.parentRelation === rel;
                    return (
                      <label
                        key={rel}
                        className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-sm cursor-pointer transition ${
                          active
                            ? "border-primary bg-primary/10 text-foreground font-semibold"
                            : "border-input bg-background text-muted-foreground hover:border-primary/50"
                        }`}
                      >
                        <input
                          type="radio"
                          name="parentRelation"
                          value={rel}
                          checked={active}
                          onChange={() =>
                            setFormData((p) => ({ ...p, parentRelation: rel }))
                          }
                          className="accent-primary"
                        />
                        {rel}'s Name
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Parent Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground ml-1">
                  {formData.parentRelation}'s Name
                </label>
                <input
                  name="parentName"
                  type="text"
                  required
                  placeholder={`${formData.parentRelation}'s full name`}
                  value={formData.parentName}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition"
                />
              </div>

              {/* Parent Contact Number */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground ml-1">
                  {formData.parentRelation}'s Contact Number
                </label>
                <div className="relative flex items-stretch gap-2">
                  <div className="relative flex-1 flex items-stretch rounded-xl border border-input bg-background focus-within:ring-2 focus-within:ring-primary/40 transition">
                    <span className="pointer-events-none flex items-center pl-3 pr-2 text-sm font-medium text-muted-foreground select-none">
                      +91
                    </span>
                    <input
                      name="parentPhone"
                      type="tel"
                      required
                      inputMode="numeric"
                      pattern="\d{10}"
                      placeholder="Mobile number"
                      aria-label="10-digit mobile number"
                      maxLength={10}
                      value={formData.parentPhone}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          parentPhone: e.target.value.replace(/\D/g, "").slice(0, 10),
                        }))
                      }
                      className="flex-1 min-w-0 bg-transparent pl-3 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none rounded-r-xl"
                    />
                  </div>
                </div>
                {formData.parentPhone.length > 0 && formData.parentPhone.length !== 10 && (
                  <p className="text-[11px] font-semibold text-destructive ml-1">
                    Please enter a valid 10-digit contact number
                  </p>
                )}
              </div>

              {/* Preferred Campus City 1 */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground ml-1">
                  Preferred Campus City 1
                </label>
                <select
                  name="preferredCity1"
                  required
                  value={formData.preferredCity1}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition"
                >
                  <option value="" disabled>Select your first preferred city</option>
                  {PREFERRED_CITIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {/* Preferred Campus City 2 */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground ml-1">
                  Preferred Campus City 2
                </label>
                <select
                  name="preferredCity2"
                  required
                  value={formData.preferredCity2}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition"
                >
                  <option value="" disabled>Select your second preferred city</option>
                  {PREFERRED_CITIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                {formData.preferredCity2 &&
                  formData.preferredCity2 === formData.preferredCity1 && (
                    <p className="text-[11px] font-semibold text-destructive ml-1">
                      Preferred Campus City 2 must be different from City 1
                    </p>
                  )}
              </div>

              {/* Registration Benefit */}
              <div className="space-y-3 rounded-xl border border-border/60 p-3 bg-muted/30">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-muted-foreground">
                    Registration Benefit
                  </label>
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-bold text-primary">
                    <Gift className="w-3 h-3" /> FIRST500 Applied
                  </span>
                </div>
                <div className="rounded-lg bg-background border border-border/60 px-3 py-2.5 space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Registration Fee</span>
                    <span className="font-semibold text-foreground line-through opacity-60">₹500</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Scholarship Benefit</span>
                    <span className="font-semibold text-primary">−₹500</span>
                  </div>
                  <div className="border-t border-border/60 my-1" />
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-foreground">Amount Payable</span>
                    <span className="text-lg font-bold text-foreground">₹0</span>
                  </div>
                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-muted-foreground">Status</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-600">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Registration Fee Waived
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Coupon</span>
                    <span className="font-mono font-semibold text-foreground">FIRST500</span>
                  </div>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Your registration benefit has been automatically applied.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl px-6 py-3.5 text-base font-bold text-accent-foreground transition-all hover:scale-[1.02] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                style={{ background: "var(--gradient-cta)", boxShadow: "var(--shadow-cta)" }}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" /> Registering...
                  </>
                ) : (
                  <>
                    Register Now <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>


      <Dialog open={showSuccess} onOpenChange={setShowSuccess}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <PartyPopper className="h-6 w-6" />
            </div>
            <DialogTitle className="text-center font-display text-xl">
              🎉 Registration Confirmed!
            </DialogTitle>
            <DialogDescription className="text-center space-y-2 pt-1">
              <span className="block">
                Your <span className="font-semibold text-foreground">FIRST500</span> benefit has been successfully applied.
              </span>
              <span className="block">
                You are successfully registered for SST N-SAT 2026.
              </span>
              <span className="block">
                Our admissions team will connect with you shortly regarding test schedules, scholarship details, and next steps.
              </span>
              <span className="block pt-1 font-semibold text-foreground">
                You're among the first 500 applicants.
              </span>
              <span className="block text-xs text-muted-foreground pt-2">
                Preparing a fresh registration form... {redirectCountdown}s
              </span>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="sm:justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                setShowSuccess(false);
                resetForm();
                requestAnimationFrame(() => {
                  const el = document.getElementById("apply");
                  if (el) {
                    el.scrollIntoView({ behavior: "smooth", block: "start" });
                  } else {
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }
                });
              }}
              className="rounded-xl px-4 py-2.5 text-sm font-bold text-accent-foreground transition-all hover:scale-[1.02] inline-flex items-center justify-center gap-2"
              style={{ background: "var(--gradient-cta)", boxShadow: "var(--shadow-cta)" }}
            >
              Start New Registration <ArrowRight className="w-4 h-4" />
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
};

export default LeadForm;
