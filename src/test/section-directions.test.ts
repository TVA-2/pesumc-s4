import { SECTION_ORDER } from "@/config/experience.config";

describe("section arrival directions", () => {
  it("keeps the configured section transitions", () => {
    expect(SECTION_ORDER.map(({ id, enterFrom }) => [id, enterFrom])).toEqual([
      ["who", { x: 0, y: 1 }],
      ["features", { x: 1, y: 0 }],
      ["world", { x: 0.12, y: 1 }],
      ["join", { x: -1, y: 0 }],
      ["creators", { x: 0, y: 1 }],
      ["community", { x: 1, y: 0.1 }],
    ]);
  });
});
