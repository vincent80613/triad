import { screen } from 'electron'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { DEFAULT_POTATO_LEVEL, potatoPreset } from '@shared/potato'
import type { Settings } from '@shared/types'
import {
  gameGraphicsOptions,
  performanceWindowSize,
  type GameWindowTarget
} from '@shared/gameGraphics'

/**
 * Merges key/value pairs into an instance's options.txt without dropping the
 * player's other video, audio or control settings.
 */
async function mergeOptions(
  gameDir: string,
  pairs: [key: string, value: string][]
): Promise<void> {
  if (!pairs.length) return
  const file = join(gameDir, 'options.txt')
  let existing = ''
  try {
    existing = await readFile(file, 'utf8')
  } catch {
    // First launch: Minecraft has not written its options yet.
  }

  const values = new Map(pairs)
  const lines = existing.split(/\r?\n/).filter((line) => line.length > 0)
  const positions = new Map<string, number>()
  lines.forEach((line, index) => {
    const separator = line.indexOf(':')
    if (separator > 0) positions.set(line.slice(0, separator), index)
  })

  for (const [key, value] of values) {
    const index = positions.get(key)
    if (index === undefined) {
      positions.set(key, lines.length)
      lines.push(`${key}:${value}`)
    } else {
      lines[index] = `${key}:${value}`
    }
  }

  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, `${lines.join('\n')}\n`, 'utf8')
}

/**
 * The max-FPS preset. The slider level decides how aggressive it is.
 *
 * The list mixes the classic keys with the Quality & Performance keys added in
 * Minecraft 1.21.11 (graphicsPreset, cutoutLeaves, textureFiltering, ...).
 * Unrecognised keys are ignored by older versions, so one list covers both.
 */
function potatoOptions(level: number): [key: string, value: string][] {
  const preset = potatoPreset(level)
  return [
    ['graphicsPreset', '"custom"'],
    ['graphicsMode', '0'],
    ['fancyGraphics', 'false'],
    ['cutoutLeaves', 'false'],
    ['improvedTransparency', 'false'],
    ['textureFiltering', '0'],
    ['renderClouds', 'false'],
    ['clouds', 'false'],
    ['cloudRange', '2'],
    ['weatherRadius', '5'],
    ['chunkSectionFadeInTime', '0'],
    ['prioritizeChunkUpdates', '0'],
    ['vignette', 'false'],
    ['renderDistance', String(preset.renderDistance)],
    ['simulationDistance', String(preset.simulationDistance)],
    ['entityDistanceScaling', preset.entityDistanceScaling.toFixed(2)],
    ['particles', String(preset.particles)],
    ['ao', 'false'],
    ['entityShadows', 'false'],
    ['maxFps', String(preset.maxFps)],
    ['enableVsync', 'false'],
    ['biomeBlendRadius', String(preset.biomeBlendRadius)],
    ['mipmapLevels', String(preset.mipmapLevels)]
  ]
}

export async function applyPotatoGraphics(
  gameDir: string,
  level: number = DEFAULT_POTATO_LEVEL
): Promise<void> {
  await mergeOptions(gameDir, potatoOptions(level))
}

/**
 * The window Triad asks Minecraft to open. Auto uses a smaller window for the
 * current screen so the game has fewer pixels to draw.
 */
export function resolveGameWindow(settings: Settings): GameWindowTarget | undefined {
  if (settings.gameWindowMode === 'fullscreen') return { fullscreen: true }
  if (settings.gameWindowMode === 'auto') {
    const display = screen.getPrimaryDisplay()
    return performanceWindowSize(display.size.width, display.size.height, display.scaleFactor)
  }
  if (settings.gameWidth > 0 && settings.gameHeight > 0) {
    return { width: settings.gameWidth, height: settings.gameHeight }
  }
  return undefined
}

/**
 * Writes the launcher's game graphics settings into options.txt. Runs before
 * every launch. Potato graphics come first, then the explicit game graphics
 * values, so a player's own render distance or frame cap wins over the preset.
 */
export async function applyGameGraphics(
  gameDir: string,
  settings: Settings
): Promise<void> {
  const pairs = settings.potatoGraphics ? potatoOptions(settings.potatoGraphicsLevel) : []
  pairs.push(...gameGraphicsOptions(settings, resolveGameWindow(settings)))
  await mergeOptions(gameDir, pairs)
}
