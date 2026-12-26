import type { JourneyMetrics } from "@/types";

export const SCENE_CONFIG = {
  ROAD_LENGTH: 220,
  TRAVEL: 170,
  BUFFER_LENGTH: 20,
} as const;

export const MILESTONE_LAYOUT = {
  START_DISTANCE: 35,
  SPACING: 28,
  END_CLEARANCE: 35,
  END_STOP_OFFSET: 8.5,
  ROAD_TAIL_BUFFER: 50,
} as const;

export const VIEWPORT = {
  MOBILE_WIDTH: 5,
  MOBILE_SCREEN: 768,
} as const;

export const CAMERA = {
  MOBILE: {
    Z: 7.5,
    Y: 2.3,
    LOOK_Z: -14,
    FOV: 66,
  },
  DESKTOP: {
    Z: 8,
    Y: 2.5,
    LOOK_Z: -15,
    FOV: 50,
  },
  LOOK_Y: 1.5,
} as const;

export const ROAD = {
  MOBILE_WIDTH: 3.5,
  DESKTOP_WIDTH: 6,
  LANE_WIDTH: 0.4,
  DASH_SPACING: 6,
  DASH_LENGTH: 1.2,
  CURB: {
    MOBILE_WIDTH: 0.6,
    DESKTOP_WIDTH: 1,
    HEIGHT: 0.2,
  },
} as const;

export const SIGN = {
  MOBILE: {
    WIDTH: 3.6,
    HEIGHT: 2.2,
    POST_HEIGHT: 3.0,
    X_OFFSET: 2.65,
  },
  DESKTOP: {
    WIDTH: 9.0,
    HEIGHT: 3.0,
    POST_HEIGHT: 6.0,
    X_OFFSET: 8.0,
  },
  POST_RADIUS: {
    MOBILE: 0.15,
    DESKTOP: 0.25,
  },
} as const;

export const BILLBOARD = {
  WIDTH: 10,
  HEIGHT: 4,
  POLE_HEIGHT: 7,
  SIGN_HEIGHT_POS: 5,
  POLE_RADIUS: 0.2,
} as const;

export const COLORS = {
  SIGN_BACKGROUND: "#004b93",
  SIGN_BORDER: "#f2f4f7",
  SIGN_FRAME: "#23262e",
  SIGN_TITLE: "#ffffff",
  SIGN_COMPANY: "#ffdd00",
  SIGN_DESCRIPTION: "#e8eef5",
  SIGN_DATE: "#d4dce6",
  SIGN_LAMP_LENS: "#fff2d6",
  POST: "#5e646e",
  POST_BASE: "#767074",
  POST_PLATE: "#353940",
  ROAD_SURFACE: "#221e26",
  ROAD_DASH: "#d8cfc4",
  CURB: "#c36d37",
  BILLBOARD_RED: "#aa0000",
  SKY_ZENITH: "#342c4c",
  SKY_MID: "#a6546a",
  SKY_HORIZON: "#f29b63",
  SUN_DISC: "#ffe3a8",
  SUN_HALO: "#ff9e64",
  FOG: "#c87568",
  SAKURA_TRUNK: "#4a3228",
  SAKURA_DARK: "#e084a6",
  SAKURA_MID: "#f4b6ca",
  SAKURA_LIGHT: "#ffe4ec",
  BUILDING_WOOD: "#3f2e2b",
  BUILDING_PLASTER: "#e6dacb",
  BUILDING_ROOF: "#242732",
  BUILDING_VERMILION: "#a63d2f",
  BUILDING_CONCRETE: "#9e9094",
  BUILDING_WINDOW_LIT: "#ffd27d",
  BUILDING_WINDOW_DARK: "#2d2836",
  GROUND: "#2b2128",
  BACKGROUND: "#2b2233",
} as const;

export const MATERIALS = {
  SIGN: {
    roughness: 0.9,
    metalness: 0,
    envMapIntensity: 0.15,
  },
  FRAME: {
    roughness: 0.6,
    metalness: 0.8,
  },
  POST: {
    roughness: 0.6,
    metalness: 0.9,
  },
  ROAD: {
    roughness: 0.95,
    metalness: 0.02,
  },
  CURB: {
    roughness: 0.7,
    metalness: 0.1,
  },
} as const;

export const LIGHTING = {
  AMBIENT_INTENSITY: 0.55,
  AMBIENT_COLOR: "#ffd6b8",
  HEMISPHERE: {
    sky: 0xffb685,
    ground: 0x3b2833,
    intensity: 0.9,
  },
  DIRECTIONAL: {
    position: [10, 14, 10] as [number, number, number],
    color: "#ffc078",
    intensity: 1.5,
    shadow: {
      MOBILE: 512,
      DESKTOP: 1024,
    },
  },
  SUN_RIM: {
    position: [-8, 9, -28] as [number, number, number],
    color: "#ff8c5a",
    intensity: 0.8,
  },
} as const;

export const PETALS = {
  MOBILE_COUNT: 130,
  DESKTOP_COUNT: 260,
  SPREAD_X: 22,
  SPREAD_Z: 55,
  MIN_Y: 0.15,
  MAX_Y: 10.5,
  SPAWN_MIN_Y: 7.2,
  COLORS: ["#ffb7c5", "#ffd1dc", "#f79bb4", "#ffe6ee"] as const,
} as const;

export const LANDSCAPE = {
  TREE_COUNT: 34,
  BUILDING_COUNT: 34,
  TREE: {
    MIN_DISTANCE: 6.2,
    MAX_DISTANCE: 7.4,
    MOBILE_MIN_DISTANCE: 4.4,
    MOBILE_MAX_DISTANCE: 5.4,
    SIGN_CLEAR_OFFSET: 16.0,
    MOBILE_SIGN_CLEAR_OFFSET: 8.5,
    MIN_SCALE: 1.3,
    MAX_SCALE: 1.48,
  },
  BUILDING: {
    MIN_DISTANCE: 17,
    MAX_DISTANCE: 34,
    MIN_SCALE: 1.0,
    MAX_SCALE: 1.45,
  },
  GROUND_SIZE: 500,
} as const;

export const ANIMATION = {
  BIKE_WOBBLE_SPEED: 2,
  BIKE_WOBBLE_AMOUNT: 0.03,
  SCROLL_LERP_FACTOR: 0.05,
} as const;

export const SCROLL = {
  JOURNEY_HEIGHT_MULTIPLIER: 5,
  HEADER_HIDE_THRESHOLD: 0.7,
  PROJECTS_SHOW_THRESHOLD: 0.95,
  TRANSITION_DURATION: "duration-500",
} as const;

export const FONTS = {
  INTER_BOLD:
    "https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hjp-Ek-_EeA.woff",
} as const;

export const PERFORMANCE = {
  MOBILE_DPR: [1, 1.5] as [number, number],
  DESKTOP_DPR: [1, 1.5] as [number, number],
  MIN_PERFORMANCE: 0.5,
} as const;

export function getMilestoneDistance(index: number): number {
  return MILESTONE_LAYOUT.START_DISTANCE + index * MILESTONE_LAYOUT.SPACING;
}

export function getJourneyMetrics(milestoneCount: number): JourneyMetrics {
  const lastMilestoneDistance =
    milestoneCount > 0
      ? getMilestoneDistance(milestoneCount - 1)
      : MILESTONE_LAYOUT.START_DISTANCE;

  const billboardDistance = Math.max(
    SCENE_CONFIG.TRAVEL,
    lastMilestoneDistance + MILESTONE_LAYOUT.END_CLEARANCE
  );

  // Scroll freezes at PROJECTS_SHOW_THRESHOLD, so scale travel to stop END_STOP_OFFSET before the end billboard.
  const travel =
    (billboardDistance - MILESTONE_LAYOUT.END_STOP_OFFSET) /
    SCROLL.PROJECTS_SHOW_THRESHOLD;

  const roadLength = billboardDistance + MILESTONE_LAYOUT.ROAD_TAIL_BUFFER;
  const scaleRatio = billboardDistance / SCENE_CONFIG.TRAVEL;
  const scrollHeightVh = Math.round(
    SCROLL.JOURNEY_HEIGHT_MULTIPLIER * 100 * scaleRatio
  );

  return {
    milestoneCount,
    roadLength,
    travel,
    billboardDistance,
    scrollHeightVh,
  };
}
