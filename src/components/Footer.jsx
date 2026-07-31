export default function Footer() {
  return (
    <footer className="border-t border-white/5 py-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-sm text-gray-500 sm:flex-row sm:px-6">
        <p>&copy; {new Date().getFullYear()} BGRemover Editor. All processing happens in your browser.</p>
        <p className="text-gray-600">Built with React, Fabric.js &amp; Supabase</p>
      </div>
    </footer>
  )
}
