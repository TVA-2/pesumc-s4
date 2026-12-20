/**
 * ASSET REFERENCES
 * ================
 * The single place where every image is named. To replace an image, upload the
 * new file and point the matching line at it. Components never import image
 * files directly; they read from ASSETS.
 *
 * The opening and "Who are we?" backgrounds are PLACEHOLDERS taken from the
 * Season 3 site, as is the command-block icon.
 */
import openingBackground from "./opening-background.webp.asset.json";
import whoEnvironment from "./who-environment.webp.asset.json";
import loaderDirt from "./loader-dirt.webp.asset.json";
import commandBlock from "./command-block.png.asset.json";
import worldOverworld from "./world-overworld.webp.asset.json";
import worldCherryVillage from "./world-cherry-village.webp.asset.json";
import worldCathedral from "./world-cathedral.webp.asset.json";
import worldFloatingIsland from "./world-floating-island.webp.asset.json";
import worldLushCave from "./world-lush-cave.webp.asset.json";
import creatorPsg from "./creator-psg.webp.asset.json";
import creatorKedar from "./creator-kedar.webp.asset.json";
import creatorJosh from "./creator-josh.webp.asset.json";
import creatorDash from "./creator-dash.webp.asset.json";
import creatorRef from "./creator-ref.webp.asset.json";
import creatorWoduh from "./creator-woduh.webp.asset.json";
import creatorGravity from "./creator-gravity.webp.asset.json";
import creatorDarkSpacePirate from "./creator-darkspacepirate.webp.asset.json";
import cubeFront from "./cube/front.svg";
import cubeBack from "./cube/back.svg";
import cubeLeft from "./cube/left.svg";
import cubeRight from "./cube/right.svg";
import cubeTop from "./cube/top.svg";
import cubeBottom from "./cube/bottom.svg";

export const ASSETS = {
  /** Full-screen image behind the opening title. */
  openingBackground: openingBackground.url,
  /** Background of the first environment ("Who are we?"). */
  whoEnvironment: whoEnvironment.url,
  /** Repeating dirt texture behind the loading screen. */
  loaderDirt: loaderDirt.url,
  /** The navigation button icon. Swap this one line to change the icon. */
  navigationIcon: commandBlock.url,
  world: {
    overworld: worldOverworld.url,
    cherryVillage: worldCherryVillage.url,
    cathedral: worldCathedral.url,
    floatingIsland: worldFloatingIsland.url,
    lushCave: worldLushCave.url,
  },
  creators: {
    psg: creatorPsg.url,
    kedar: creatorKedar.url,
    josh: creatorJosh.url,
    dash: creatorDash.url,
    ref: creatorRef.url,
    woduh: creatorWoduh.url,
    gravity: creatorGravity.url,
    darkSpacePirate: creatorDarkSpacePirate.url,
  },
  /**
   * Six 64x64 placeholder faces for the community cubes. Replace any face by
   * swapping the matching file under src/assets/cube/ (and updating its import
   * above if you change the format, e.g. to PNG or WebP).
   */
  cube: {
    front: cubeFront,
    back: cubeBack,
    left: cubeLeft,
    right: cubeRight,
    top: cubeTop,
    bottom: cubeBottom,
  },
} as const;
