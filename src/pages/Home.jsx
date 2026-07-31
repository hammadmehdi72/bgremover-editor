import { Link } from 'react-router-dom'
import { Sparkles, Layers, Type, Download, ShieldCheck, Zap } from 'lucide-react'

const features = [
  {
    icon: Sparkles,
    title: 'AI background removal',
    desc: 'Remove backgrounds instantly using an in-browser AI model — no uploads to a server.',
  },
  {
    icon: Layers,
    title: 'Custom backgrounds',
    desc: 'Swap in solid colors or gradients behind your subject with one click.',
  },
  {
    icon: Type,
    title: 'Text overlays',
    desc: 'Add editable text layers on a full Fabric.js canvas editor.',
  },
  {
    icon: Zap,
    title: 'Social presets',
    desc: 'One-click resize for LinkedIn, Instagram, Twitter and WhatsApp DP.',
  },
  {
    icon: Download,
    title: 'Export PNG',
    desc: 'Download your finished image in high quality PNG format.',
  },
  {
    icon: ShieldCheck,
    title: 'Private by design',
    desc: 'Background removal runs locally in your browser — your photos never leave your device unless you save them.',
  },
]

export default function Home() {
  return (
    <div>
      <section className="relative overflow-hidden px-4 pb-20 pt-20 sm:px-6 sm:pt-28">
        <div
          className="pointer-events-none absolute inset-0 -z-10 opacity-40"
          style={{
            background:
              'radial-gradient(600px circle at 20% 0%, rgba(124,92,255,0.25), transparent 60%), radial-gradient(600px circle at 80% 20%, rgba(34,211,238,0.18), transparent 60%)',
          }}
        />
        <div className="mx-auto max-w-3xl text-center">
          <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-medium text-gray-300">
            <Sparkles size={14} className="text-accent" />
            Free, browser-based background removal
          </span>
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-6xl">
            Remove backgrounds.
            <br />
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Design something new.
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-gray-400">
            Upload a photo, strip the background with on-device AI, then drop in a
            gradient, add text, and export it perfectly sized for any social platform.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/editor"
              className="rounded-lg bg-primary px-6 py-3 font-medium text-white shadow-lg shadow-primary/20 transition hover:bg-primary-hover"
            >
              Open the editor
            </Link>
            <Link
              to="/signup"
              className="rounded-lg border border-white/10 px-6 py-3 font-medium text-gray-200 transition hover:bg-white/5"
            >
              Create free account
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="rounded-2xl border border-white/10 bg-surface p-6 transition hover:border-white/20"
            >
              <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 text-primary">
                <Icon size={20} />
              </span>
              <h2 className="mb-2 text-lg font-semibold text-white">{title}</h2>
              <p className="text-sm leading-relaxed text-gray-400">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-white/5 px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold text-white">Ready to try it?</h2>
          <p className="mt-3 text-gray-400">
            No credit card needed. Drop an image in and see the magic happen.
          </p>
          <Link
            to="/editor"
            className="mt-8 inline-block rounded-lg bg-primary px-6 py-3 font-medium text-white transition hover:bg-primary-hover"
          >
            Start editing
          </Link>
        </div>
      </section>
    </div>
  )
}
