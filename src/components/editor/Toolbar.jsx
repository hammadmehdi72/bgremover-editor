import { useState } from 'react'
import { Type, Trash2, Download, Save, Loader2 } from 'lucide-react'
import { RESIZE_PRESETS } from '../../lib/presets'
import { GRADIENT_PRESETS, SOLID_COLOR_PRESETS } from '../../lib/gradientPresets'

function Section({ title, children }) {
  return (
    <div className="border-b border-white/10 pb-5">
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
        {title}
      </h3>
      {children}
    </div>
  )
}

export default function Toolbar({
  presetKey,
  onPresetChange,
  onSolidBackground,
  onGradientBackground,
  onAddText,
  selected,
  onUpdateSelectedText,
  onDeleteSelected,
  onExport,
  onSave,
  isAuthenticated,
  saving,
}) {
  const [bgMode, setBgMode] = useState('gradient')
  const [customFrom, setCustomFrom] = useState('#7c5cff')
  const [customTo, setCustomTo] = useState('#22d3ee')
  const [angle, setAngle] = useState(135)

  return (
    <div className="flex w-full flex-col gap-5 rounded-2xl border border-white/10 bg-surface p-5 lg:w-80">
      <Section title="Resize preset">
        <div className="grid grid-cols-2 gap-2">
          {RESIZE_PRESETS.map((p) => (
            <button
              key={p.key}
              onClick={() => onPresetChange(p.key)}
              className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
                presetKey === p.key
                  ? 'border-primary bg-primary/15 text-white'
                  : 'border-white/10 text-gray-300 hover:border-white/25'
              }`}
            >
              {p.label}
              <span className="block text-xs font-normal text-gray-500">
                {p.width}&times;{p.height}
              </span>
            </button>
          ))}
        </div>
      </Section>

      <Section title="Background">
        <div className="mb-3 flex gap-2">
          <button
            onClick={() => setBgMode('solid')}
            className={`flex-1 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
              bgMode === 'solid' ? 'bg-primary text-white' : 'bg-surface-2 text-gray-400'
            }`}
          >
            Solid
          </button>
          <button
            onClick={() => setBgMode('gradient')}
            className={`flex-1 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
              bgMode === 'gradient' ? 'bg-primary text-white' : 'bg-surface-2 text-gray-400'
            }`}
          >
            Gradient
          </button>
        </div>

        {bgMode === 'solid' ? (
          <div className="flex flex-wrap gap-2">
            {SOLID_COLOR_PRESETS.map((c) => (
              <button
                key={c}
                onClick={() => onSolidBackground(c)}
                className="h-8 w-8 rounded-full border border-white/20 transition hover:scale-110"
                style={{ backgroundColor: c }}
                aria-label={c}
              />
            ))}
            <label className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-dashed border-white/30 text-xs text-gray-400">
              +
              <input
                type="color"
                className="sr-only"
                onChange={(e) => onSolidBackground(e.target.value)}
              />
            </label>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-3 gap-2">
              {GRADIENT_PRESETS.map((g) => (
                <button
                  key={g.key}
                  onClick={() => onGradientBackground(g.from, g.to, 135)}
                  title={g.label}
                  className="h-9 rounded-lg border border-white/10 transition hover:scale-105"
                  style={{ background: `linear-gradient(135deg, ${g.from}, ${g.to})` }}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
                className="h-8 w-8 rounded border border-white/20 bg-transparent"
              />
              <input
                type="color"
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
                className="h-8 w-8 rounded border border-white/20 bg-transparent"
              />
              <input
                type="range"
                min="0"
                max="360"
                value={angle}
                onChange={(e) => setAngle(Number(e.target.value))}
                className="flex-1 accent-primary"
              />
              <button
                onClick={() => onGradientBackground(customFrom, customTo, angle)}
                className="rounded-lg bg-surface-2 px-3 py-1.5 text-xs font-medium text-gray-200 hover:bg-white/10"
              >
                Apply
              </button>
            </div>
          </div>
        )}
      </Section>

      <Section title="Text">
        <button
          onClick={onAddText}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm font-medium text-gray-200 transition hover:bg-white/5"
        >
          <Type size={16} /> Add text
        </button>

        {selected && (
          <div className="mt-4 flex flex-col gap-3 rounded-lg border border-white/10 bg-surface-2 p-3">
            <div className="flex items-center gap-2">
              <label className="w-16 text-xs text-gray-400">Color</label>
              <input
                type="color"
                value={selected.fill || '#ffffff'}
                onChange={(e) => onUpdateSelectedText({ fill: e.target.value })}
                className="h-7 w-7 rounded border border-white/20 bg-transparent"
              />
              <label className="ml-3 w-16 text-xs text-gray-400">Size</label>
              <input
                type="range"
                min="12"
                max="200"
                value={selected.fontSize || 40}
                onChange={(e) => onUpdateSelectedText({ fontSize: Number(e.target.value) })}
                className="flex-1 accent-primary"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  onUpdateSelectedText({
                    fontWeight: selected.fontWeight === '700' ? '400' : '700',
                  })
                }
                className={`rounded-lg px-3 py-1 text-sm font-bold ${
                  selected.fontWeight === '700' ? 'bg-primary text-white' : 'bg-white/5 text-gray-300'
                }`}
              >
                B
              </button>
              <button
                onClick={() =>
                  onUpdateSelectedText({
                    fontStyle: selected.fontStyle === 'italic' ? 'normal' : 'italic',
                  })
                }
                className={`rounded-lg px-3 py-1 text-sm italic ${
                  selected.fontStyle === 'italic' ? 'bg-primary text-white' : 'bg-white/5 text-gray-300'
                }`}
              >
                I
              </button>
              <button
                onClick={onDeleteSelected}
                className="ml-auto flex items-center gap-1 rounded-lg bg-red-500/10 px-3 py-1 text-sm font-medium text-red-400 hover:bg-red-500/20"
              >
                <Trash2 size={14} /> Delete
              </button>
            </div>
          </div>
        )}
      </Section>

      <div className="flex flex-col gap-2">
        <button
          onClick={onExport}
          className="flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-medium text-white transition hover:bg-primary-hover"
        >
          <Download size={16} /> Download PNG
        </button>
        {isAuthenticated && (
          <button
            onClick={onSave}
            disabled={saving}
            className="flex items-center justify-center gap-2 rounded-lg border border-white/10 px-4 py-2.5 font-medium text-gray-200 transition hover:bg-white/5 disabled:opacity-60"
          >
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            {saving ? 'Saving…' : 'Save to history'}
          </button>
        )}
      </div>
    </div>
  )
}
