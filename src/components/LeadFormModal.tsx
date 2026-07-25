import { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import LeadForm from "./LeadForm";

export const OPEN_LEAD_FORM_EVENT = "open-lead-form";

export type LeadFormKind = "register" | "brochure" | "prepkit";

const ASSETS: Record<Exclude<LeadFormKind, "register">, { url: string; filename: string; label: string }> = {
  brochure: {
    url: "/__l5e/assets-v1/b7df124a-7a6e-44cb-9911-57f655b895f3/Sunstone-BBA-Brochure-2026.pdf",
    filename: "Sunstone-BBA-Brochure-2026.pdf",
    label: "brochure",
  },
  prepkit: {
    url: "/__l5e/assets-v1/9a5d56a1-f374-49b6-9ec5-10be34671157/Sunstone-CSAT-Prep-Kit.pdf",
    filename: "Sunstone-CSAT-Prep-Kit.pdf",
    label: "preparation kit",
  },
};

export const openLeadFormModal = (kind: LeadFormKind = "register") => {
  window.dispatchEvent(new CustomEvent(OPEN_LEAD_FORM_EVENT, { detail: { kind } }));
};

const triggerDownload = (url: string, filename: string) => {
  try {
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  } catch (_) {}
};

const LeadFormModal = () => {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<LeadFormKind>("register");
  const kindRef = useRef<LeadFormKind>("register");
  const firedRef = useRef(false);

  useEffect(() => {
    const openHandler = (e: Event) => {
      const detail = (e as CustomEvent).detail || {};
      const k: LeadFormKind = detail.kind || "register";
      kindRef.current = k;
      setKind(k);
      firedRef.current = false;
      setOpen(true);
    };
    const completeHandler = () => {
      const k = kindRef.current;
      if (k === "register" || firedRef.current) return;
      firedRef.current = true;
      const asset = ASSETS[k];
      triggerDownload(asset.url, asset.filename);
    };
    window.addEventListener(OPEN_LEAD_FORM_EVENT, openHandler);
    window.addEventListener("lead-form-complete", completeHandler);
    return () => {
      window.removeEventListener(OPEN_LEAD_FORM_EVENT, openHandler);
      window.removeEventListener("lead-form-complete", completeHandler);
    };
  }, []);

  const asset = kind !== "register" ? ASSETS[kind] : null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        style={{ left: "50%", top: "50%", transform: "translate(-50%, -50%)", translate: "none" }}
        className="max-w-md sm:max-w-lg p-0 border-0 bg-transparent shadow-none max-h-[90vh] overflow-y-auto"
      >

        <DialogTitle className="sr-only">
          {kind === "brochure"
            ? "Download Brochure"
            : kind === "prepkit"
            ? "Download Preparation Kit"
            : "Register for the Scholarship Test"}
        </DialogTitle>
        {asset && (
          <div className="mb-2 rounded-xl bg-primary/10 text-foreground text-xs sm:text-sm px-3 py-2 text-center">
            Fill your details to get the {asset.label}.{" "}
            <a
              href={asset.url}
              download={asset.filename}
              className="underline font-semibold text-primary"
            >
              Didn't start? Download {asset.label}
            </a>
          </div>
        )}
        <LeadForm leadSource={kind === "register" ? "registration" : kind} />
      </DialogContent>
    </Dialog>
  );
};

export default LeadFormModal;
