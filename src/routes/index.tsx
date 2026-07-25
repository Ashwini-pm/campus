import { createFileRoute } from "@tanstack/react-router";
import CampusPage, { fontLinks } from "@/components/CampusPage";
import body from "@/generated/itm-body.html?raw";

// Root falls back to the ITM Dehradun campus page.
export const Route = createFileRoute("/")({
  component: () => <CampusPage bodyHtml={body} />,
  head: () => ({
    meta: [
      { title: "ITM Dehradun, powered by Sunstone: Campus Overview" },
      {
        name: "description",
        content:
          "ITM Dehradun, powered by Sunstone: programmes, fees, approvals, accommodation and recruiters for the ITM Dehradun campus.",
      },
      { property: "og:title", content: "ITM Dehradun, powered by Sunstone: Campus Overview" },
      {
        property: "og:description",
        content:
          "ITM Dehradun, powered by Sunstone: programmes, fees, approvals, accommodation and recruiters for the ITM Dehradun campus.",
      },
    ],
    links: fontLinks,
  }),
});
