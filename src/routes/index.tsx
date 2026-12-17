import { createFileRoute } from "@tanstack/react-router";
import { Experience } from "@/components/experience/Experience";

const TITLE = "PESU Minecraft — Season 4 prototype";
const DESCRIPTION =
  "PESU Minecraft is the biggest student-driven Minecraft and gaming community at PES University. Server IP, Discord, modpack and how to join.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Experience,
});
