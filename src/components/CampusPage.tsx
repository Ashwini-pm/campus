import { useEffect, useRef } from "react";
import { Toaster } from "sonner";
import LeadFormModal, { openLeadFormModal } from "@/components/LeadFormModal";
import HeroFormMount from "@/components/HeroFormMount";
// Shared styles + script for every campus page.
import stylesCss from "@/generated/csat-styles.css?raw";
import scriptJs from "@/generated/csat-script.js?raw";

/**
 * Renders a single campus landing page from its generated body HTML,
 * injecting the shared styles + script and wiring the lead-form / video logic.
 * The body differs per route (ITM, ADYPU, ...); everything else is shared.
 */
export default function CampusPage({ bodyHtml }: { bodyHtml: string }) {
  const ranRef = useRef(false);

  useEffect(() => {
    if (ranRef.current) return;
    ranRef.current = true;
    // Execute the original page's inline script in global scope
    const s = document.createElement("script");
    s.textContent = scriptJs;
    document.body.appendChild(s);

    // Intercept "Register Now" CTAs → open the React LeadFormModal.
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;

      // Testimonial video cards → autoplay YouTube iframe from the thumbnail id.
      const videoBtn = target?.closest(
        'button[aria-label^="Play video"]',
      ) as HTMLElement | null;
      if (videoBtn) {
        const img = videoBtn.querySelector("img") as HTMLImageElement | null;
        const id = img?.src.match(/\/vi\/([A-Za-z0-9_-]{6,})\//)?.[1];
        if (id) {
          e.preventDefault();
          e.stopPropagation();
          const iframe = document.createElement("iframe");
          iframe.src = `https://www.youtube.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
          iframe.title = videoBtn.getAttribute("aria-label") || "Video";
          iframe.setAttribute(
            "allow",
            "autoplay; encrypted-media; picture-in-picture; web-share",
          );
          iframe.setAttribute("allowfullscreen", "");
          iframe.setAttribute("frameborder", "0");
          iframe.className = "absolute inset-0 h-full w-full";
          const frame = document.createElement("div");
          frame.className =
            "relative aspect-[9/16] w-full overflow-hidden rounded-2xl border border-border bg-black";
          frame.appendChild(iframe);
          const wrap = document.createElement("div");
          wrap.className = videoBtn.className;
          wrap.appendChild(frame);
          videoBtn.replaceWith(wrap);
        }
        return;
      }

      const btn = target?.closest("button, a") as HTMLElement | null;
      if (!btn) return;
      if (btn.closest("[data-lead-modal]")) return;
      if (btn.closest("[role='dialog']")) return;
      if (btn.closest("#apply")) return;
      const txt = (btn.textContent || "").trim().toLowerCase();
      let kind: "register" | "brochure" | "prepkit" | null = null;
      if (txt.includes("preparation kit") || txt.includes("prep kit")) kind = "prepkit";
      else if (txt.includes("download brochure")) kind = "brochure";
      else if (
        txt === "register now" ||
        txt === "apply now" ||
        txt === "register for c-sat" ||
        txt.startsWith("register now")
      )
        kind = "register";
      if (!kind) return;
      e.preventDefault();
      e.stopPropagation();
      openLeadFormModal(kind);
    };

    document.addEventListener("click", onClick, true);

    return () => {
      s.remove();
      document.removeEventListener("click", onClick, true);
    };
  }, []);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: stylesCss }} />
      <div dangerouslySetInnerHTML={{ __html: bodyHtml }} />
      <HeroFormMount />
      <LeadFormModal />
      <Toaster richColors position="top-center" />
    </>
  );
}

// Shared <head> links (Mulish font) reused by every campus route.
export const fontLinks = [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Mulish:wght@400;500;600;700;800;900&display=swap",
  },
];
