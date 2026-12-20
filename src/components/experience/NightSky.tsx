/**
 * NIGHT SKY
 * =========
 * A dark navy gradient with several star layers stacked on top of each other.
 * Each layer is its own element so it can be moved independently; the master
 * timeline slides each one upward by a different distance while the visitor
 * scrolls, which is what produces the parallax.
 *
 * Each layer is taller than the screen by exactly the distance it will travel,
 * so it never runs out of stars.
 *
 * Stars are plain square elements: no blur, no glow, no rounded corners,
 * matching the vanilla Minecraft night sky.
 */
import { useMemo } from "react";
import { BREAKPOINTS, NIGHT } from "@/config/experience.config";
import { generateStars } from "@/experience/starfield";
import { useIsNarrowScreen } from "@/hooks/use-is-narrow-screen";

export function NightSky() {
  const narrow = useIsNarrowScreen(BREAKPOINTS.mobile);

  const layers = useMemo(
    () =>
      NIGHT.layers.map((layer, index) => ({
        config: layer,
        stars: generateStars(layer, NIGHT.randomSeed + index),
      })),
    [],
  );

  return (
    <div className="night" aria-hidden="true">
      <div data-anim="starfield" className="night__starfield">
        {layers.map(({ config, stars }, index) => {
          // Phones draw fewer stars. The list is cut short rather than regenerated, so positions stay stable.
          const visibleCount = narrow
            ? Math.round(stars.length * NIGHT.mobileDensityFactor)
            : stars.length;
          return (
            <div
              key={index}
              data-anim="star-layer"
              className="night__layer"
              style={{ height: `${100 + config.travelVh}vh` }}
            >
              {stars.slice(0, visibleCount).map((star, starIndex) => (
                <i
                  key={starIndex}
                  className="night__star"
                  style={{
                    left: `${star.left}%`,
                    top: `${star.top}%`,
                    width: star.sizePx,
                    height: star.sizePx,
                    opacity: star.opacity,
                  }}
                />
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
