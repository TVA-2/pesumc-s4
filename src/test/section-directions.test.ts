import { SECTION_ORDER } from "@/config/experience.config";

// Merged rule: "who" still rises vertically after the night sky; every later
// section enters from the right so backgrounds stitch without gaps or overlap.
describe("section arrival directions", () => {
  it("keeps the first section rising vertically", () => {
    expect(SECTION_ORDER[0]?.enterFrom).toEqual({ x: 0, y: 1 });
  });

  it.each(SECTION_ORDER.slice(1).map((section) => [section.id, section.enterFrom] as const))(
    "%s arrives horizontally from the right",
    (_id, enterFrom) => {
      expect(enterFrom).toEqual({ x: 1, y: 0 });
    },
  );
});
