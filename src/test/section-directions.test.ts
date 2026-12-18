import { SECTION_ORDER } from "@/config/experience.config";

// Rule: new pages arrive only from the right or from the bottom-right corner.
describe("section arrival directions", () => {
  it.each(SECTION_ORDER.map((section) => [section.id, section.enterFrom] as const))(
    "%s arrives from the right or the bottom-right",
    (_id, enterFrom) => {
      expect(enterFrom.x).toBeGreaterThan(0);
      expect(enterFrom.y).toBeGreaterThanOrEqual(0);
    },
  );
});
