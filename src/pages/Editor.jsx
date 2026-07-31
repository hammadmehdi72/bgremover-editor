import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { RotateCcw } from 'lucide-react'
import Dropzone from '../components/Dropzone'
import CanvasEditor from '../components/editor/CanvasEditor'
import Spinner from '../components/Spinner'
import { useBackgroundRemoval } from '../hooks/useBackgroundRemoval'
import { useAuth } from '../context/AuthContext'
import { saveConversion } from '../lib/conversions'

export default function Editor() {
  const { user } = useAuth()
  const { process, status, progress, error } = useBackgroundRemoval()
  const [originalFile, setOriginalFile] = useState(null)
  const [processedUrl, setProcessedUrl] = useState(null)
  const [processedBlob, setProcessedBlob] = useState(null)
  const [saving, setSaving] = useState(false)
  const objectUrlsRef = useRef([])

  useEffect(() => {
    return () => {
      objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [])

  const handleFile = async (file) => {
    setOriginalFile(file)
    setProcessedUrl(null)
    setProcessedBlob(null)
    try {
      const blob = await process(file)
      const url = URL.createObjectURL(blob)
      objectUrlsRef.current.push(url)
      setProcessedBlob(blob)
      setProcessedUrl(url)
    } catch {
      // error state is surfaced via the hook
    }
  }

  const handleReset = () => {
    setOriginalFile(null)
    setProcessedUrl(null)
    setProcessedBlob(null)
  }

  const handleSave = async (exportedBlob) => {
    if (!user) return
    setSaving(true)
    try {
      await saveConversion({
        userId: user.id,
        originalFile,
        processedBlob: exportedBlob || processedBlob,
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-white sm:text-3xl">Editor</h1>
          <p className="mt-1 text-sm text-gray-400">
            Upload an image, remove the background, then customize and export.
          </p>
        </div>
        {(originalFile || processedUrl) && (
          <button
            onClick={handleReset}
            className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm font-medium text-gray-300 transition hover:bg-white/5"
          >
            <RotateCcw size={16} /> Start over
          </button>
        )}
      </div>

      {!originalFile && <Dropzone onFileAccepted={handleFile} />}

      {originalFile && status === 'loading' && (
        <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-white/10 bg-surface py-24">
          <Spinner size={40} />
          <p className="text-gray-300">Removing background&hellip;</p>
          {progress > 0 && <p className="text-sm text-gray-500">{progress}%</p>}
          <p className="max-w-sm text-center text-xs text-gray-600">
            The AI model runs locally in your browser. The first run downloads the model
            and may take a little longer.
          </p>
        </div>
      )}

      {status === 'error' && (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center text-red-400">
          <p className="font-medium">Something went wrong removing the background.</p>
          <p className="mt-1 text-sm">{error}</p>
          <button
            onClick={handleReset}
            className="mt-4 rounded-lg border border-red-500/30 px-4 py-2 text-sm font-medium hover:bg-red-500/10"
          >
            Try another image
          </button>
        </div>
      )}

      {status === 'done' && processedUrl && (
        <CanvasEditor
          subjectImageUrl={processedUrl}
          isAuthenticated={!!user}
          onSave={handleSave}
          saving={saving}
        />
      )}

      {!user && status === 'done' && (
        <p className="mt-6 text-center text-sm text-gray-500">
          <Link to="/login" className="text-accent hover:underline">
            Log in
          </Link>{' '}
          to save your conversions to history.
        </p>
      )}
    </div>
  )
}
