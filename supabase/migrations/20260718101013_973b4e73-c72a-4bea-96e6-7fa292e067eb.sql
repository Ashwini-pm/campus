
CREATE TABLE public.leads (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  program TEXT NOT NULL,
  state TEXT NOT NULL,
  user_city TEXT,
  highest_qualification TEXT,
  class_10_percentage TEXT,
  class_10_cgpa TEXT,
  class_10_year TEXT,
  class_12_percentage TEXT,
  class_12_year TEXT,
  class_12_stream TEXT,
  year_of_qualification TEXT,
  assigned_city TEXT,
  assigned_campus_id INTEGER,
  assigned_campus_name TEXT,
  assigned_counsellor_id UUID,
  amount INTEGER DEFAULT 0,
  payment_status TEXT DEFAULT 'pending',
  paid_at TIMESTAMPTZ,
  coupon_code TEXT,
  parent_relation TEXT,
  parent_name TEXT,
  parent_phone TEXT,
  preferred_city_1 TEXT,
  preferred_city_2 TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  lead_source_category TEXT,
  registration_attempts INTEGER DEFAULT 1,
  last_registered_at TIMESTAMPTZ DEFAULT now(),
  sunstone_status TEXT,
  sunstone_user_id TEXT,
  sunstone_pushed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX leads_phone_idx ON public.leads (phone);
CREATE INDEX leads_email_idx ON public.leads (email);
GRANT ALL ON public.leads TO service_role;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.otp_verifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  phone TEXT NOT NULL,
  code_hash TEXT NOT NULL,
  verified BOOLEAN NOT NULL DEFAULT false,
  attempts INTEGER NOT NULL DEFAULT 0,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX otp_verifications_phone_idx ON public.otp_verifications (phone, created_at DESC);
GRANT ALL ON public.otp_verifications TO service_role;
ALTER TABLE public.otp_verifications ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.counsellors (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  campus_id INTEGER,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT ALL ON public.counsellors TO service_role;
ALTER TABLE public.counsellors ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.private_config (
  key TEXT NOT NULL PRIMARY KEY,
  value TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT ALL ON public.private_config TO service_role;
ALTER TABLE public.private_config ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.set_updated_at() RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER leads_set_updated_at BEFORE UPDATE ON public.leads
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
