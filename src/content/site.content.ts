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
  /** Numeric server address (copied to clipboard). */
  ip: "000.000.0.0",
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
    { number: "3", title: "Add the Server", detail: "000.000.0.0 in Multiplayer menu" },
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
 * Placeholder modpack contents pulled from the current pesumc.top site.
 * Replace or edit this list when the Season 4 modpack is ready.
 */
export type ModpackItem = {
  name: string;
  description?: string;
  href?: string;
};

export type ModpackCategory = {
  title: string;
  items: readonly ModpackItem[];
};

export const MOD_CONTENTS: readonly ModpackCategory[] = [
  {
    title: "Gameplay & Utility",
    items: [
      {
        name: "Simple Voice Chat",
        description: "Proximity voice chat, talk to nearby players in-game.",
        href: "https://modrinth.com/plugin/simple-voice-chat",
      },
      { name: "Sit", description: "Right-click stairs and slabs to sit down." },
      {
        name: "Trimmable Tools",
        description: "Apply armor trims to tools and weapons for full drip.",
        href: "https://modrinth.com/mod/trimmable-tools",
      },
      { name: "Player Head Drops" },
      {
        name: "Right Click Harvest",
        href: "https://modrinth.com/mod/right-click-harvest",
      },
      { name: "Trade Cycling", href: "https://modrinth.com/mod/trade-cycling" },
      {
        name: "AudioPlayer",
        description: "Upload custom audio to discs, goat horns, and heads.",
        href: "https://modrinth.com/mod/audioplayer",
      },
      {
        name: "Image2Map",
        description: "Turn any image into an in-game map from a URL.",
        href: "https://modrinth.com/mod/image2map",
      },
      { name: "Just Enough Items (JEI)", href: "https://modrinth.com/mod/jei" },
      {
        name: "Enchantment Descriptions",
        href: "https://modrinth.com/mod/enchantment-descriptions",
      },
    ],
  },
  {
    title: "Terrain",
    items: [
      {
        name: "Terralith",
        description:
          "Overhauls the Overworld with 100+ new biomes using only vanilla blocks, from alpine highlands to volcanic wastes.",
        href: "https://modrinth.com/mod/terralith",
      },
      {
        name: "Tectonic",
        description:
          "Reworks terrain generation for taller mountains, deeper rivers and more dramatic, realistic landscapes.",
        href: "https://modrinth.com/mod/tectonic",
      },
    ],
  },
  {
    title: "Structures",
    items: [
      {
        name: "Dungeons and Taverns",
        description:
          "Adds 100s of new structures to the world, from dungeons and taverns to hidden loot rooms, each hand-designed with themed loot and puzzles.",
        href: "https://modrinth.com/datapack/dungeons-and-taverns",
      },
      {
        name: "DnT: Ancient City Overhaul",
        href: "https://modrinth.com/datapack/dungeons-and-taverns-ancient-city-overhaul",
      },
      {
        name: "DnT: Desert Temple Overhaul",
        href: "https://modrinth.com/datapack/dungeons-and-taverns-desert-temple-overhaul",
      },
      {
        name: "DnT: Nether Fortress Overhaul",
        href: "https://modrinth.com/datapack/dungeons-and-taverns-nether-fortress-overhaul",
      },
      {
        name: "DnT: Ocean Monument Overhaul",
        href: "https://modrinth.com/datapack/dungeons-and-taverns-ocean-monument-overhaul",
      },
      {
        name: "DnT: Pillager Outpost Overhaul",
        href: "https://modrinth.com/datapack/dungeons-and-taverns-pillager-outpost-overhaul",
      },
      {
        name: "DnT: Swamp Hut Overhaul",
        href: "https://modrinth.com/datapack/dungeons-and-taverns-swamp-hut-overhaul",
      },
      {
        name: "DnT: Woodland Mansion Overhaul",
        href: "https://modrinth.com/datapack/dungeons-and-taverns-woodland-mansion-overhaul",
      },
      {
        name: "Moog's Voyager Structures",
        href: "https://modrinth.com/mod/moogs-voyager-structures",
      },
      {
        name: "Moog's Soaring Structures",
        href: "https://modrinth.com/mod/moogs-soaring-structures",
      },
      { name: "Structory", href: "https://modrinth.com/mod/structory" },
      { name: "Towns and Towers", href: "https://modrinth.com/mod/towns-and-towers" },
      { name: "Sparse Structures", href: "https://modrinth.com/mod/sparse-structures" },
    ],
  },
  {
    title: "Nether",
    items: [
      {
        name: "Incendium",
        description:
          "A full-scale Nether remaster with new biomes, hostile mobs, mini-bosses, unique fortresses, and new weapons and armor.",
        href: "https://modrinth.com/mod/incendium",
      },
      {
        name: "Amplified Nether Height",
        description: "Extra vertical build room in the Nether for towering cliffs and deep chasms.",
      },
    ],
  },
  {
    title: "End",
    items: [
      {
        name: "Stellarity Lite",
        description: "A large End expansion with new biomes, structures, mobs and end-game gear.",
        href: "https://modrinth.com/datapack/stellarity-lite",
      },
      {
        name: "Nullscape",
        description: "Reworks the outer End into a vast, eerie void of new terrain.",
        href: "https://modrinth.com/mod/nullscape",
      },
      {
        name: "True Ending",
        description: "Makes the dragon fight harder with new attacks and more.",
        href: "https://modrinth.com/mod/tru-e-ending",
      },
    ],
  },
  {
    title: "Alternate Eye of Ender",
    items: [
      {
        name: "Alternate Eye of Ender",
        description:
          "Reaching the End is no longer a quick grind. Gather Ender Pearls, Blaze Powder, Prismarine Shards, Echo Shards and Wind Charges from across the world.",
        href: "https://modrinth.com/datapack/alternate-eye-of-ender",
      },
    ],
  },
  {
    title: "Waystones",
    items: [
      {
        name: "Waystones",
        description:
          "Craftable Waystones replace the TPA system. Traveling between linked Waystones costs 1 XP level per 3,000 blocks; each player can have up to 9 linked Waystones.",
        href: "https://modrinth.com/datapack/waystones-data-pack",
      },
    ],
  },
  {
    title: "Performance",
    items: [
      { name: "C2ME", href: "https://modrinth.com/mod/c2me-fabric" },
      { name: "Lithium", href: "https://modrinth.com/mod/lithium" },
      { name: "Krypton", href: "https://modrinth.com/mod/krypton" },
      { name: "ScalableLux", href: "https://modrinth.com/mod/scalablelux" },
      { name: "Noisium", href: "https://modrinth.com/mod/noisium" },
      { name: "ModernFix", href: "https://modrinth.com/mod/modernfix" },
      { name: "FerriteCore", href: "https://modrinth.com/mod/ferrite-core" },
      { name: "ServerCore", href: "https://modrinth.com/mod/servercore" },
      { name: "Chunky", href: "https://modrinth.com/plugin/chunky" },
      { name: "Spark", href: "https://modrinth.com/mod/spark" },
      { name: "Async", href: "https://modrinth.com/mod/vmp-fabric" },
      { name: "Clumps", href: "https://modrinth.com/mod/clumps" },
      { name: "Alternate Current", href: "https://modrinth.com/mod/alternate-current" },
      { name: "Very Many Players (VMP)", href: "https://modrinth.com/mod/vmp-fabric" },
      {
        name: "Get It Together, Drops!",
        href: "https://modrinth.com/mod/get-it-together-drops",
      },
      { name: "Neruina - Ticking Entity Fixer", href: "https://modrinth.com/mod/neruina" },
    ],
  },
  {
    title: "Server & Admin",
    items: [
      { name: "LuckPerms", href: "https://modrinth.com/plugin/luckperms" },
      { name: "EasyAuth", href: "https://modrinth.com/mod/easyauth" },
      { name: "Allied (Teams)", href: "https://modrinth.com/mod/allied" },
      { name: "ClaimMod (LandClaim)", href: "https://modrinth.com/plugin/landclaimplugin" },
      { name: "SimpleDiscordLink" },
      { name: "Styled Player List", href: "https://modrinth.com/mod/styledplayerlist" },
      { name: "Crystal Combat Log" },
      { name: "Anti Freecam" },
      { name: "Anti Xray" },
      { name: "No Portals" },
      { name: "Locator Bar Removed" },
      { name: "Inventory Restore" },
      { name: "Permissions Post Auth" },
      { name: "Progressive Eyes" },
      { name: "TT20 (TPS)" },
      { name: "VC Interaction" },
      { name: "Fabric Proxy Lite" },
      { name: "PESU MC Stats" },
      { name: "ModMenu", href: "https://modrinth.com/mod/modmenu" },
      { name: "Configurable" },
      { name: "CraterLib" },
    ],
  },
  {
    title: "Others",
    items: [
      { name: "Ghast Mayhem" },
      { name: "Remove SDL Intro" },
      { name: "Shogi" },
      { name: "Fabric API" },
      { name: "Cloth Config" },
      { name: "YACL" },
      { name: "Balm" },
      { name: "JamLib" },
      { name: "PuzzlesLib" },
      { name: "Cristellib" },
      { name: "OtterLib" },
      { name: "Lithostitched" },
      { name: "Placeholder API" },
      { name: "ForgeConfig APIPort" },
      { name: "Fabric Language Kotlin" },
    ],
  },
];

export type NavigationLink = {
  label: string;
  section: SectionId;
  /** Optional element to focus after jumping to the section. */
  focus?: string;
  /** Optional popover id to open after jumping to the section. */
  openPopover?: string;
};

/**
 * The command-block menu. `section` is where the link jumps to.
 * `focus` (optional) names an element to focus after the jump.
 * `openPopover` (optional) opens a popover on arrival.
 */
export const NAVIGATION_LINKS: readonly NavigationLink[] = [
  { label: "Who are we?", section: "who" },
  { label: "Server Features", section: "features" },
  { label: "World Showcase", section: "world" },
  { label: "How to Join", section: "join" },
  { label: "Creators", section: "creators" },
  { label: "Community", section: "community" },
  { label: "Modpack Downloads", section: "who", focus: "modpack-download" },
  {
    label: "View Mod Contents",
    section: "who",
    focus: "mod-contents",
    openPopover: "mod-contents",
  },
];
