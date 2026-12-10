/**
 * Game video settings the launcher writes into Minecraft before launch.
 *
 * Every value has a "leave Minecraft alone" state so a fresh install never
 * changes the player's own video settings. The options are written to
 * options.txt, and the window size is also passed on the command line, which
 * makes the resolution apply immediately on the next launch.
 */

export type GameWindowMode = 'default' | 'auto' | 'windowed' | 'fullscreen'
export type GameQuality = 'default' | 'fast' | 'fancy'
export type GameParticles = 'default' | 'all' | 'decreased' | 'minimal'
export type GameClouds = 'default' | 'fast' | 'fancy' | 'off'
export type GameToggle = 'default' | 'on' | 'off'

export interface GameGraphicsSettings {
  /** default = leave Minecraft's own window mode alone. */
  gameWindowMode: GameWindowMode
  /** 0 = leave the game's own window size alone. */
  gameWidth: number
  /** 0 = leave the game's own window size alone. */
  gameHeight: number
  /** 0 = leave Minecraft's own frame cap alone. 260 means unlimited. */
  gameMaxFps: number
  /** 0 = leave Minecraft's own render distance alone. */
  gameRenderDistance: number
  /** 0 = leave Minecraft's own simulation distance alone. */
  gameSimulationDistance: number
  /** Percent, 50-200. 0 = leave Minecraft's own entity distance alone. */
  gameEntityDistance: number
  gameQuality: GameQuality
  gameParticles: GameParticles
  gameSmoothLighting: GameToggle
  gameClouds: GameClouds
  gameEntityShadows: GameToggle
  gameVsync: GameToggle
  /**
   * Writes the small Minecraft settings that have no launcher slider:
   * biome blending, mipmaps, texture filtering, screen effects, glint and so
   * on. Every one of them costs frames, so off is the fastest choice. The run
   * animation stays on.
   */
  gameMaxPerformance: boolean
}

export const DEFAULT_GAME_GRAPHICS: GameGraphicsSettings = {
  gameWindowMode: 'default',
  gameWidth: 0,
  gameHeight: 0,
  gameMaxFps: 0,
  gameRenderDistance: 0,
  gameSimulationDistance: 0,
  gameEntityDistance: 0,
  gameQuality: 'default',
  gameParticles: 'default',
  gameSmoothLighting: 'default',
  gameClouds: 'default',
  gameEntityShadows: 'default',
  gameVsync: 'default',
  gameMaxPerformance: false
}

export const GAME_WIDTH_MIN = 320
export const GAME_WIDTH_MAX = 7680
export const GAME_HEIGHT_MIN = 240
export const GAME_HEIGHT_MAX = 4320

/** The one-click "highest FPS" values. The window size follows the screen. */
export const MAX_FPS_GRAPHICS: GameGraphicsSettings = {
  ...DEFAULT_GAME_GRAPHICS,
  gameWindowMode: 'auto',
  gameMaxFps: 260,
  gameRenderDistance: 4,
  gameSimulationDistance: 5,
  gameEntityDistance: 50,
  gameQuality: 'fast',
  gameParticles: 'minimal',
  gameSmoothLighting: 'off',
  gameClouds: 'off',
  gameEntityShadows: 'off',
  gameVsync: 'off',
  gameMaxPerformance: true
}

export function isMaxFpsGraphics(settings: GameGraphicsSettings): boolean {
  const keys = Object.keys(MAX_FPS_GRAPHICS) as (keyof GameGraphicsSettings)[]
  return keys.every((key) => settings[key] === MAX_FPS_GRAPHICS[key])
}

export interface GameWindowTarget {
  width?: number
  height?: number
  fullscreen?: boolean
}

/**
 * A lower-cost window for the current screen: about two thirds of the native
 * width and height, which cuts the pixel count to roughly 44%. The output is
 * rounded to even numbers because Minecraft expects whole pixels.
 */
export function performanceWindowSize(
  screenWidth: number,
  screenHeight: number,
  scaleFactor = 1
): { width: number; height: number } {
  const nativeWidth = Math.max(960, Math.round(screenWidth * scaleFactor))
  const nativeHeight = Math.max(540, Math.round(screenHeight * scaleFactor))
  const even = (value: number): number => Math.max(2, Math.round(value / 2) * 2)
  return {
    width: Math.min(2560, even((nativeWidth * 2) / 3)),
    height: Math.min(1440, even((nativeHeight * 2) / 3))
  }
}

/**
 * Extra video keys that a slider cannot reach. Only written when the player
 * asks for every FPS tweak, because each one trades a little look for speed.
 * Keys that a newer Minecraft does not know are ignored by the game.
 */
const MAX_PERFORMANCE_OPTIONS: [key: string, value: string][] = [
  ['improvedTransparency', 'false'],
  ['textureFiltering', '0'],
  ['cutoutLeaves', 'false'],
  ['chunkSectionFadeInTime', '0'],
  ['prioritizeChunkUpdates', '0'],
  ['vignette', 'false'],
  ['cloudRange', '2'],
  ['weatherRadius', '5'],
  ['biomeBlendRadius', '0'],
  ['mipmapLevels', '0'],
  ['screenEffectScale', '0.0'],
  ['darknessEffectScale', '0.0'],
  ['menuBackgroundBlurriness', '0.0'],
  ['glintSpeed', '0.0'],
  ['glintStrength', '0.0']
]

function toggleValue(value: GameToggle): 'true' | 'false' | null {
  if (value === 'on') return 'true'
  if (value === 'off') return 'false'
  return null
}

/**
 * options.txt key/value pairs for the selected settings. Keys that Minecraft
 * does not know are ignored, so one list covers old and new game versions.
 */
export function gameGraphicsOptions(
  settings: GameGraphicsSettings,
  window?: GameWindowTarget
): [key: string, value: string][] {
  const options: [string, string][] = []

  if (window?.fullscreen) {
    options.push(['fullscreen', 'true'])
  } else if (window?.width && window?.height) {
    options.push(['fullscreen', 'false'])
    options.push(['overrideWidth', String(window.width)])
    options.push(['overrideHeight', String(window.height)])
  } else if (settings.gameWindowMode === 'windowed') {
    options.push(['fullscreen', 'false'])
  }

  if (settings.gameMaxFps > 0) {
    options.push(['maxFps', String(settings.gameMaxFps)])
  }
  if (settings.gameRenderDistance > 0) {
    options.push(['renderDistance', String(settings.gameRenderDistance)])
  }
  if (settings.gameSimulationDistance > 0) {
    options.push(['simulationDistance', String(settings.gameSimulationDistance)])
  }
  if (settings.gameEntityDistance > 0) {
    options.push([
      'entityDistanceScaling',
      (Math.max(50, settings.gameEntityDistance) / 100).toFixed(2)
    ])
  }

  if (settings.gameQuality === 'fast') {
    options.push(['graphicsPreset', '"fast"'])
    options.push(['graphicsMode', '0'])
    options.push(['fancyGraphics', 'false'])
    options.push(['cutoutLeaves', 'false'])
  } else if (settings.gameQuality === 'fancy') {
    options.push(['graphicsPreset', '"fancy"'])
    options.push(['graphicsMode', '1'])
    options.push(['fancyGraphics', 'true'])
    options.push(['cutoutLeaves', 'true'])
  }

  if (settings.gameParticles === 'all') options.push(['particles', '0'])
  else if (settings.gameParticles === 'decreased') options.push(['particles', '1'])
  else if (settings.gameParticles === 'minimal') options.push(['particles', '2'])

  const smoothLighting = toggleValue(settings.gameSmoothLighting)
  if (smoothLighting) options.push(['ao', smoothLighting])

  if (settings.gameClouds === 'off') {
    options.push(['renderClouds', 'false'])
    options.push(['clouds', 'false'])
  } else if (settings.gameClouds === 'fast') {
    options.push(['renderClouds', 'fast'])
    options.push(['clouds', 'true'])
  } else if (settings.gameClouds === 'fancy') {
    options.push(['renderClouds', 'true'])
    options.push(['clouds', 'true'])
  }

  const entityShadows = toggleValue(settings.gameEntityShadows)
  if (entityShadows) options.push(['entityShadows', entityShadows])

  const vsync = toggleValue(settings.gameVsync)
  if (vsync) options.push(['enableVsync', vsync])

  // Pushed last so these win over the preset values above.
  if (settings.gameMaxPerformance) {
    // 1.7.4 wrote these two off, which made running look frozen. They cost
    // almost no frames, so put them back for any file the old build touched.
    options.push(['bobView', 'true'])
    options.push(['fovEffectScale', '1.0'])
    options.push(...MAX_PERFORMANCE_OPTIONS)
  }

  return options
}
