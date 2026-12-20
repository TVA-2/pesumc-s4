/**
 * SITE CONTENT
 * ============
 * All words, links and lists shown on the site. Everything here was taken from the
 * current Season 3 website (https://pesumc.top). Nothing is invented.
 * Update this file when Season 4 details are ready; no component needs to change.
 */
import type { SectionId } from "@/config/experience.config";
import { ASSETS } from "@/assets";

export const SERVER = {
  ip: "pesumc.top",
  discordUrl: "https://discord.gg/BJuyDHBm52",
  modpackUrl:
    "https://github.com/PESU-Minecraft/S3_resourcepack/releases/download/v1.6/PESU.Minecraft.S3-modpack.zip",
  instagramUrl: "https://www.instagram.com/pesumc/",
  youtubeUrl: "https://www.youtube.com/@PESUMinecraft",
} as const;

export const OPENING_TITLE = { lineOne: "PESU", lineTwo: "MINECRAFT" } as const;

export const WHO = {
  heading: "Who are we?",
  introduction:
    "PESU Minecraft is the biggest student-driven Minecraft and gaming community at PES University. We relentlessly work to bring our players bigger seasons, custom content and a welcoming home for everyone who loves the game.",
} as const;

export const FEATURES = {
  heading: "Server Features",
  items: [
    {
      title: "Google Cloud Powered",
      description: "Enterprise-grade hosting with 64 GB RAM for smooth packed nights.",
    },
    {
      title: "World Generation",
      description: "Overworld, Nether and End generation rebuilt with terrain mods.",
    },
    {
      title: "Exploration",
      description: "30k x 30k world with 90+ structures, dungeons, towers and towns.",
    },
    {
      title: "Duels System",
      description: "Custom kits, multiple arenas, team duels and a competitive ELO ranking system.",
    },
    {
      title: "Custom Modpack",
      description: "Curated biomes, structures, mobs, trims, waystones and quality mods.",
    },
    {
      title: "New Bosses & Loot",
      description: "Fresh boss progression, stronger End fights and better rewards.",
    },
    {
      title: "Anticheat & Fair Play",
      description: "Anticheat protection against xray, reach hacks and combat exploits.",
    },
    {
      title: "Vanilla Plus Feel",
      description: "More content and progression while keeping the vanilla essence.",
    },
    { title: "Team Play", description: "Make teams, work together and fight team battles." },
    { title: "Discord Sync", description: "Real-time chat synchronization via DiscordSRV." },
    { title: "Proximity Voice", description: "In-game voice chat for immersive gameplay." },
    { title: "Enhanced Combat", description: "Combat logging protection and player head drops." },
  ],
} as const;

/** Add, remove or reorder entries freely; the showcase lays itself out from this list. */
export const WORLD = {
  heading: "World Showcase",
  images: [
    { src: ASSETS.world.overworld, caption: "Overworld Vista" },
    { src: ASSETS.world.cherryVillage, caption: "Cherry Blossom Village" },
    { src: ASSETS.world.cathedral, caption: "Gothic Cathedral" },
    { src: ASSETS.world.floatingIsland, caption: "Floating Island" },
    { src: ASSETS.world.lushCave, caption: "Lush Cave Discovery" },
  ],
} as const;

export const JOIN = {
  heading: "How to Join",
  steps: [
    { number: "1", title: "Join the Discord", detail: "Hop into our community server" },
    {
      number: "2",
      title: "Verify Yourself",
      detail: "Auth using xymic bot or manual verification",
    },
    { number: "2.5", title: "Download Modpack", detail: "Optional" },
    { number: "3", title: "Add the Server", detail: "pesumc.top in Multiplayer menu" },
    { number: "4", title: "Grab Your Code", detail: "A unique join code shows on your screen" },
    {
      number: "5",
      title: "DM the PESU MC Bot",
      detail: "Iron Golem rank, find its username in the player tab",
    },
    { number: "6", title: "Play & Register", detail: "Click Play, then /register <password>" },
  ],
} as const;

export const CREATORS = {
  heading: "Creators",
  tagline: "The crew that keeps PESU Minecraft alive",
  people: [
    { name: "PSG", role: "Owner", discord: "psg2007_", avatar: ASSETS.creators.psg },
    { name: "Kedar", role: "Admin", discord: "edwardtheenderman", avatar: ASSETS.creators.kedar },
    { name: "Josh", role: "Head admin", discord: "josh9090", avatar: ASSETS.creators.josh },
    { name: "Dash", role: "CEO", discord: "daringdash", avatar: ASSETS.creators.dash },
    { name: "Ref", role: "Co-founder", discord: "dotpmm", avatar: ASSETS.creators.ref },
    { name: "Woduh", role: "woodstock", discord: "woodmuch", avatar: ASSETS.creators.woduh },
    {
      name: "Gravity",
      role: "Developer",
      discord: "gravityboots",
      avatar: ASSETS.creators.gravity,
    },
    {
      name: "DarkSpacePirate",
      role: "Wandering Trader",
      discord: "darkspacepirate",
      avatar: ASSETS.creators.darkSpacePirate,
    },
  ],
} as const;

export const COMMUNITY = {
  heading: "Community",
  description: "A welcoming home for everyone who loves the game.",
  links: [
    { label: "Discord", href: SERVER.discordUrl },
    { label: "Instagram", href: SERVER.instagramUrl },
    { label: "YouTube", href: SERVER.youtubeUrl },
  ],
} as const;

/**
 * The command-block menu. `section` is where the link jumps to.
 * `focus` (optional) names an element in that section to highlight after the jump.
 */
export const NAVIGATION_LINKS: readonly { label: string; section: SectionId; focus?: string }[] = [
  { label: "Who are we?", section: "who" },
  { label: "Server Features", section: "features" },
  { label: "World Showcase", section: "world" },
  { label: "How to Join", section: "join" },
  { label: "Creators", section: "creators" },
  { label: "Community", section: "community" },
  { label: "Modpack Downloads", section: "who", focus: "modpack-download" },
];
