export default function Spinner({ size = 32, className = '' }) {
  return (
    <div
      className={`animate-spin rounded-full border-2 border-white/10 border-t-primary ${className}`}
      style={{ width: size, height: size }}
      role="status"
      aria-label="Loading"
    />
  )
}
