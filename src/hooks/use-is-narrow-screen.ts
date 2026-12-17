import { useEffect, useState } from "react";

/** True when the window is narrower than `maxWidthPx`. Starts false so server and browser agree. */
export function useIsNarrowScreen(maxWidthPx: number) {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const query = window.matchMedia(`(max-width: ${maxWidthPx - 1}px)`);
    const update = () => setNarrow(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [maxWidthPx]);
  return narrow;
}
