/**
 * Game video settings the launcher writes into Minecraft before launch.
 *
 * Every value has a "leave Minecraft alone" state so a fresh install never
 * changes the player's own video settings. The options are written to
 * options.txt, and the window size is also passed on the command line, which
 * makes the resolution apply immediately on the next launch.
 */

export type GameWindowMode = 'default' | 'windowed' | 'fullscreen'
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
  gameVsync: 'default'
}

export const GAME_WIDTH_MIN = 320
export const GAME_WIDTH_MAX = 7680
export const GAME_HEIGHT_MIN = 240
export const GAME_HEIGHT_MAX = 4320

export interface ResolutionPreset {
  width: number
  height: number
  label: string
  hint: string
}

export const RESOLUTION_PRESETS: ResolutionPreset[] = [
  { width: 854, height: 480, label: '854 × 480', hint: 'Biggest FPS gain' },
  { width: 960, height: 540, label: '960 × 540', hint: 'Fast' },
  { width: 1280, height: 720, label: '1280 × 720', hint: 'Fast' },
  { width: 1600, height: 900, label: '1600 × 900', hint: 'Balanced' },
  { width: 1920, height: 1080, label: '1920 × 1080', hint: 'Full HD' },
  { width: 2560, height: 1440, label: '2560 × 1440', hint: 'Sharp' },
  { width: 3840, height: 2160, label: '3840 × 2160', hint: '4K' }
]

export interface FpsPreset {
  id: 'max' | 'balanced' | 'sharp'
  name: string
  description: string
  values: GameGraphicsSettings
}

/**
 * One-click kits that set every game graphics value at once. All of them keep
 * the FPS cap at 260, which Minecraft shows as Unlimited.
 */
export const FPS_PRESETS: FpsPreset[] = [
  {
    id: 'max',
    name: 'Max FPS',
    description: '480p window, almost every effect off. The biggest gain on weak laptops.',
    values: {
      ...DEFAULT_GAME_GRAPHICS,
      gameWindowMode: 'windowed',
      gameWidth: 854,
      gameHeight: 480,
      gameMaxFps: 260,
      gameRenderDistance: 4,
      gameSimulationDistance: 5,
      gameEntityDistance: 50,
      gameQuality: 'fast',
      gameParticles: 'minimal',
      gameSmoothLighting: 'off',
      gameClouds: 'off',
      gameEntityShadows: 'off',
      gameVsync: 'off'
    }
  },
  {
    id: 'balanced',
    name: 'Balanced',
    description: '720p with fast graphics, fewer particles and no shadows. A good everyday mix.',
    values: {
      ...DEFAULT_GAME_GRAPHICS,
      gameWindowMode: 'windowed',
      gameWidth: 1280,
      gameHeight: 720,
      gameMaxFps: 260,
      gameRenderDistance: 8,
      gameSimulationDistance: 6,
      gameEntityDistance: 75,
      gameQuality: 'fast',
      gameParticles: 'decreased',
      gameSmoothLighting: 'off',
      gameClouds: 'fast',
      gameEntityShadows: 'off',
      gameVsync: 'off'
    }
  },
  {
    id: 'sharp',
    name: 'Sharp',
    description: '1080p with fancy graphics. Fewer frames, much better looks.',
    values: {
      ...DEFAULT_GAME_GRAPHICS,
      gameWindowMode: 'windowed',
      gameWidth: 1920,
      gameHeight: 1080,
      gameMaxFps: 260,
      gameRenderDistance: 12,
      gameSimulationDistance: 10,
      gameEntityDistance: 100,
      gameQuality: 'fancy',
      gameParticles: 'all',
      gameSmoothLighting: 'on',
      gameClouds: 'fancy',
      gameEntityShadows: 'on',
      gameVsync: 'off'
    }
  }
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
  settings: GameGraphicsSettings
): [key: string, value: string][] {
  const options: [string, string][] = []

  if (settings.gameWindowMode === 'fullscreen') {
    options.push(['fullscreen', 'true'])
  } else if (settings.gameWindowMode === 'windowed') {
    options.push(['fullscreen', 'false'])
  }

  if (
    settings.gameWindowMode !== 'fullscreen' &&
    settings.gameWidth > 0 &&
    settings.gameHeight > 0
  ) {
    options.push(['overrideWidth', String(settings.gameWidth)])
    options.push(['overrideHeight', String(settings.gameHeight)])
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

  return options
}

/** True when the current values match one of the one-click kits. */
export function matchingFpsPreset(settings: GameGraphicsSettings): FpsPreset | undefined {
  return FPS_PRESETS.find((preset) => {
    const keys = Object.keys(preset.values) as (keyof GameGraphicsSettings)[]
    return keys.every((key) => settings[key] === preset.values[key])
  })
}
