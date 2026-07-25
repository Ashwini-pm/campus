import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import LeadForm from "./LeadForm";

/**
 * Replaces the static hero form snapshots (rendered from the generated HTML)
 * with the live React <LeadForm /> so the multi-step flow (Step 1 → 2 → 3)
 * works inline in the hero, not only in the modal.
 */
const HeroFormMount = () => {
  const [hosts, setHosts] = useState<HTMLElement[]>([]);

  useEffect(() => {
    const nodes = Array.from(
      document.querySelectorAll<HTMLElement>("#apply"),
    );
    nodes.forEach((n) => {
      // Wipe static markup (progress bar + step-1 form + trust line)
      n.innerHTML = "";
      // Neutralise the styling so LeadForm's own card chrome shows
      n.className = "";
      n.removeAttribute("style");
    });
    setHosts(nodes);
  }, []);

  return (
    <>
      {hosts.map((el, i) => createPortal(<LeadForm key={i} />, el))}
    </>
  );
};

export default HeroFormMount;
