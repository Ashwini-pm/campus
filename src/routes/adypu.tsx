import { createFileRoute } from "@tanstack/react-router";
import CampusPage, { fontLinks } from "@/components/CampusPage";
import body from "@/generated/adypu-body.html?raw";

export const Route = createFileRoute("/adypu")({
  component: () => <CampusPage bodyHtml={body} />,
  head: () => ({
    meta: [
      { title: "Ajeenkya DY Patil University (ADYPU), Pune: Campus Overview" },
      {
        name: "description",
        content:
          "ADYPU, Pune, powered by Sunstone: programmes, fees, approvals, accommodation and recruiters for the Ajeenkya DY Patil University campus.",
      },
      { property: "og:title", content: "Ajeenkya DY Patil University (ADYPU), Pune: Campus Overview" },
      {
        property: "og:description",
        content:
          "ADYPU, Pune, powered by Sunstone: programmes, fees, approvals, accommodation and recruiters for the Ajeenkya DY Patil University campus.",
      },
    ],
    links: fontLinks,
  }),
});
