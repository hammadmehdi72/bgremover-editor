import { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { UploadCloud, Image as ImageIcon } from 'lucide-react'

export default function Dropzone({ onFileAccepted }) {
  const onDrop = useCallback(
    (acceptedFiles) => {
      const file = acceptedFiles[0]
      if (file) onFileAccepted(file)
    },
    [onFileAccepted]
  )

  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    onDrop,
    accept: { 'image/png': [], 'image/jpeg': [], 'image/webp': [] },
    maxFiles: 1,
    multiple: false,
  })

  return (
    <div>
      <div
        {...getRootProps()}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-16 text-center transition ${
          isDragActive
            ? 'border-primary bg-primary/5'
            : 'border-white/15 bg-surface hover:border-white/30 hover:bg-surface-2'
        }`}
      >
        <input {...getInputProps()} />
        <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/15 text-primary">
          {isDragActive ? <UploadCloud size={26} /> : <ImageIcon size={26} />}
        </span>
        <p className="text-lg font-medium text-white">
          {isDragActive ? 'Drop your image here' : 'Drag & drop an image'}
        </p>
        <p className="mt-1 text-sm text-gray-400">
          or click to browse &middot; PNG, JPG, WEBP
        </p>
      </div>
      {fileRejections.length > 0 && (
        <p className="mt-3 text-sm text-red-400">
          {fileRejections[0].file.name} was rejected — please use a PNG, JPG, or WEBP image.
        </p>
      )}
    </div>
  )
}
