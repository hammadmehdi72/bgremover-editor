import { useCallback, useEffect, useRef, useState } from 'react'
import { Canvas, FabricImage, Textbox, Gradient } from 'fabric'
import { DEFAULT_PRESET_KEY, getPreset } from '../lib/presets'

const MAX_PREVIEW_SIZE = 520

function fitImageToCanvas(canvas, img) {
  const maxW = canvas.width * 0.85
  const maxH = canvas.height * 0.85
  const scale = Math.min(maxW / img.width, maxH / img.height, 1)
  img.set({
    left: canvas.width / 2,
    top: canvas.height / 2,
    originX: 'center',
    originY: 'center',
    scaleX: scale,
    scaleY: scale,
  })
}

export function useEditorCanvas(subjectImageUrl) {
  const canvasElRef = useRef(null)
  const fabricRef = useRef(null)
  const subjectImgRef = useRef(null)

  const [ready, setReady] = useState(false)
  const [presetKey, setPresetKey] = useState(DEFAULT_PRESET_KEY)
  const [previewScale, setPreviewScale] = useState(1)
  const [selected, setSelected] = useState(null)

  // Initialize the canvas once.
  useEffect(() => {
    const preset = getPreset(presetKey)
    const canvas = new Canvas(canvasElRef.current, {
      width: preset.width,
      height: preset.height,
      backgroundColor: '#1f2937',
      preserveObjectStacking: true,
    })
    fabricRef.current = canvas

    const syncSelection = () => {
      const obj = canvas.getActiveObject()
      setSelected(obj && obj.type === 'textbox' ? obj : null)
    }
    canvas.on('selection:created', syncSelection)
    canvas.on('selection:updated', syncSelection)
    canvas.on('selection:cleared', () => setSelected(null))

    const handleKeydown = (e) => {
      const active = canvas.getActiveObject()
      if (!active || active.isEditing) return
      if (e.key === 'Delete' || e.key === 'Backspace') {
        canvas.remove(active)
        canvas.discardActiveObject()
        canvas.renderAll()
        setSelected(null)
      }
    }
    window.addEventListener('keydown', handleKeydown)

    setReady(true)

    return () => {
      window.removeEventListener('keydown', handleKeydown)
      canvas.dispose()
      fabricRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Load / replace the subject (background-removed) image.
  useEffect(() => {
    if (!ready || !subjectImageUrl) return
    const canvas = fabricRef.current
    let cancelled = false

    FabricImage.fromURL(subjectImageUrl, { crossOrigin: 'anonymous' }).then((img) => {
      if (cancelled || !fabricRef.current) return
      if (subjectImgRef.current) {
        canvas.remove(subjectImgRef.current)
      }
      fitImageToCanvas(canvas, img)
      img.set({ selectable: true, hasControls: true })
      canvas.add(img)
      canvas.sendObjectToBack(img)
      subjectImgRef.current = img
      canvas.renderAll()
    })

    return () => {
      cancelled = true
    }
  }, [ready, subjectImageUrl])

  // Apply preset dimensions and recompute preview scale.
  useEffect(() => {
    if (!ready) return
    const canvas = fabricRef.current
    const preset = getPreset(presetKey)
    canvas.setDimensions({ width: preset.width, height: preset.height })
    if (subjectImgRef.current) {
      fitImageToCanvas(canvas, subjectImgRef.current)
    }
    canvas.renderAll()
    setPreviewScale(Math.min(1, MAX_PREVIEW_SIZE / Math.max(preset.width, preset.height)))
  }, [ready, presetKey])

  const setSolidBackground = useCallback((color) => {
    const canvas = fabricRef.current
    if (!canvas) return
    canvas.backgroundColor = color
    canvas.renderAll()
  }, [])

  const setGradientBackground = useCallback((from, to, angleDeg = 135) => {
    const canvas = fabricRef.current
    if (!canvas) return
    const rad = (angleDeg * Math.PI) / 180
    const x = Math.cos(rad)
    const y = Math.sin(rad)
    const gradient = new Gradient({
      type: 'linear',
      coords: {
        x1: canvas.width * (0.5 - x / 2),
        y1: canvas.height * (0.5 - y / 2),
        x2: canvas.width * (0.5 + x / 2),
        y2: canvas.height * (0.5 + y / 2),
      },
      colorStops: [
        { offset: 0, color: from },
        { offset: 1, color: to },
      ],
    })
    canvas.backgroundColor = gradient
    canvas.renderAll()
  }, [])

  const addText = useCallback((text = 'Your text here') => {
    const canvas = fabricRef.current
    if (!canvas) return
    const textbox = new Textbox(text, {
      left: canvas.width / 2,
      top: canvas.height / 2,
      originX: 'center',
      originY: 'center',
      fontSize: Math.round(canvas.width * 0.08),
      fill: '#ffffff',
      fontFamily: 'Inter, system-ui, sans-serif',
      fontWeight: '600',
      textAlign: 'center',
    })
    canvas.add(textbox)
    canvas.setActiveObject(textbox)
    canvas.renderAll()
    setSelected(textbox)
  }, [])

  const updateSelectedText = useCallback((props) => {
    const canvas = fabricRef.current
    const obj = canvas?.getActiveObject()
    if (!obj) return
    obj.set(props)
    canvas.renderAll()
    setSelected({ ...obj })
  }, [])

  const deleteSelected = useCallback(() => {
    const canvas = fabricRef.current
    const obj = canvas?.getActiveObject()
    if (!obj) return
    canvas.remove(obj)
    canvas.discardActiveObject()
    canvas.renderAll()
    setSelected(null)
  }, [])

  const exportPNG = useCallback(async () => {
    const canvas = fabricRef.current
    if (!canvas) return null
    canvas.discardActiveObject()
    canvas.renderAll()
    const dataUrl = canvas.toDataURL({ format: 'png', multiplier: 1 })
    const res = await fetch(dataUrl)
    return res.blob()
  }, [])

  return {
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
  }
}
