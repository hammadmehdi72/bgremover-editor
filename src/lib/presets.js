export const RESIZE_PRESETS = [
  { key: 'linkedin', label: 'LinkedIn', width: 400, height: 400 },
  { key: 'instagram', label: 'Instagram', width: 1080, height: 1080 },
  { key: 'twitter', label: 'Twitter / X', width: 400, height: 400 },
  { key: 'whatsapp', label: 'WhatsApp DP', width: 500, height: 500 },
]

export const DEFAULT_PRESET_KEY = 'instagram'

export function getPreset(key) {
  return RESIZE_PRESETS.find((p) => p.key === key) || RESIZE_PRESETS[0]
}
