import { useEffect, useState } from 'react'
import { Download, Trash2, ImageOff } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { listConversions, deleteConversion } from '../lib/conversions'
import Spinner from '../components/Spinner'

function formatDate(iso) {
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

export default function History() {
  const { user } = useAuth()
  const [conversions, setConversions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {
    if (!user) return
    let cancelled = false
    setLoading(true)
    listConversions(user.id)
      .then((data) => {
        if (!cancelled) setConversions(data)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [user])

  const handleDelete = async (conversion) => {
    setDeletingId(conversion.id)
    try {
      await deleteConversion(conversion)
      setConversions((prev) => prev.filter((c) => c.id !== conversion.id))
    } catch (err) {
      setError(err.message)
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-semibold text-white sm:text-3xl">History</h1>
      <p className="mt-1 text-sm text-gray-400">Your past background removal conversions.</p>

      {error && (
        <div className="mt-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-400">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Spinner size={36} />
        </div>
      ) : conversions.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-surface py-24 text-center">
          <ImageOff className="mb-4 text-gray-600" size={40} />
          <p className="text-gray-300">No conversions yet</p>
          <p className="mt-1 text-sm text-gray-500">
            Processed images you save from the editor will show up here.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {conversions.map((c) => (
            <div
              key={c.id}
              className="overflow-hidden rounded-2xl border border-white/10 bg-surface"
            >
              <div className="grid grid-cols-2 gap-px bg-white/5">
                <div className="aspect-square overflow-hidden bg-[repeating-conic-gradient(#1a1c24_0%_25%,#14151b_0%_50%)] bg-[length:16px_16px]">
                  <img
                    src={c.original_url}
                    alt="Original"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="aspect-square overflow-hidden bg-[repeating-conic-gradient(#1a1c24_0%_25%,#14151b_0%_50%)] bg-[length:16px_16px]">
                  <img
                    src={c.processed_url}
                    alt="Processed"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-xs text-gray-500">{formatDate(c.created_at)}</span>
                <div className="flex items-center gap-2">
                  <a
                    href={c.processed_url}
                    download
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg p-2 text-gray-400 transition hover:bg-white/5 hover:text-white"
                    aria-label="Download"
                  >
                    <Download size={16} />
                  </a>
                  <button
                    onClick={() => handleDelete(c)}
                    disabled={deletingId === c.id}
                    className="rounded-lg p-2 text-gray-400 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
                    aria-label="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
