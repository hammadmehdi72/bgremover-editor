import { useEffect, useState } from 'react'
import { useEditorCanvas } from '../../hooks/useEditorCanvas'
import { getPreset } from '../../lib/presets'
import Toolbar from './Toolbar'

export default function CanvasEditor({ subjectImageUrl, isAuthenticated, onSave, saving }) {
  const {
    canvasElRef,
    ready,
    presetKey,
    setPresetKey,
    previewScale,
    selected,
    setSolidBackground,
    setGradientBackground,
    addText,
    updateSelectedText,
    deleteSelected,
    exportPNG,
  } = useEditorCanvas(subjectImageUrl)

  const [statusMsg, setStatusMsg] = useState(null)
  const preset = getPreset(presetKey)

  useEffect(() => {
    if (ready) {
      setGradientBackground('#7c5cff', '#22d3ee', 135)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready])

  const handleExport = async () => {
    const blob = await exportPNG()
    if (!blob) return
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `bgremover-${preset.key}-${Date.now()}.png`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }

  const handleSave = async () => {
    const blob = await exportPNG()
    if (!blob || !onSave) return
    setStatusMsg(null)
    try {
      await onSave(blob)
      setStatusMsg({ type: 'success', text: 'Saved to your history.' })
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message || 'Failed to save.' })
    }
  }

  return (
    <div className="flex flex-col gap-6 lg:flex-row">
      <div className="flex flex-1 flex-col items-center gap-4">
        <div
          className="overflow-hidden rounded-2xl border border-white/10 bg-[repeating-conic-gradient(#1a1c24_0%_25%,#14151b_0%_50%)] bg-[length:20px_20px] shadow-2xl"
          style={{ width: preset.width * previewScale, height: preset.height * previewScale }}
        >
          <div
            style={{
              width: preset.width,
              height: preset.height,
              transform: `scale(${previewScale})`,
              transformOrigin: 'top left',
            }}
          >
            <canvas ref={canvasElRef} />
          </div>
        </div>
        <p className="text-xs text-gray-500">
          {preset.width}&times;{preset.height}px &middot; drag to reposition, double-click text to edit
        </p>
        {statusMsg && (
          <p
            className={`text-sm ${
              statusMsg.type === 'success' ? 'text-emerald-400' : 'text-red-400'
            }`}
          >
            {statusMsg.text}
          </p>
        )}
      </div>

      <Toolbar
        presetKey={presetKey}
        onPresetChange={setPresetKey}
        onSolidBackground={setSolidBackground}
        onGradientBackground={setGradientBackground}
        onAddText={() => addText()}
        selected={selected}
        onUpdateSelectedText={updateSelectedText}
        onDeleteSelected={deleteSelected}
        onExport={handleExport}
        onSave={handleSave}
        isAuthenticated={isAuthenticated}
        saving={saving}
      />
    </div>
  )
}
