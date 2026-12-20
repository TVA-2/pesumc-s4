import { SECTION_ORDER } from "@/config/experience.config";
import { resolveEnterFrom } from "@/experience/sceneSchedule";

describe("section arrival directions", () => {
  it("keeps the configured desktop transitions", () => {
    expect(SECTION_ORDER.map(({ id, enterFrom }) => [id, enterFrom])).toEqual([
      ["who", { x: 0, y: 1 }],
      ["features", { x: 1, y: 0 }],
      ["world", { x: 0.12, y: 1 }],
      ["join", { x: -1, y: 0 }],
      ["creators", { x: 0, y: 1 }],
      ["community", { x: 1, y: 0.1 }],
    ]);
  });

  it("forces every phone section transition to move vertically only", () => {
    for (const { enterFrom } of SECTION_ORDER) {
      expect(resolveEnterFrom(enterFrom, true)).toEqual({ x: 0, y: 1 });
    }
  });

  it("leaves desktop directions untouched", () => {
    expect(resolveEnterFrom({ x: 1, y: 0 }, false)).toEqual({ x: 1, y: 0 });
    expect(resolveEnterFrom({ x: 0.12, y: 1 }, false)).toEqual({ x: 0.12, y: 1 });
  });
});
