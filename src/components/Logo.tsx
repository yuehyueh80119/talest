// Loads src/assets/logo.png (full lockup) and logo-mark.png (emblem only) if they exist;
// otherwise shows a text wordmark, so the build keeps working without the images.
const logoModules = import.meta.glob<string>('../assets/{logo,logo-mark}.png', {
  eager: true,
  import: 'default',
})
const findLogo = (name: string): string | undefined =>
  Object.entries(logoModules).find(([path]) => path.endsWith(`/${name}.png`))?.[1]

const logoSrc = findLogo('logo')
const markSrc = findLogo('logo-mark')

interface LogoProps {
  className?: string
  /** 'full' = emblem + TALEST wordmark, 'mark' = emblem only */
  variant?: 'full' | 'mark'
}

function Logo({ className = 'h-9', variant = 'full' }: LogoProps) {
  const src = variant === 'mark' ? (markSrc ?? logoSrc) : logoSrc

  if (src) {
    return <img src={src} alt="TALEST" className={`${className} w-auto`} />
  }

  return (
    <span className="font-serif text-2xl font-bold tracking-[0.15em]">
      <span className="text-accent-fire">TAL</span>
      <span className="text-accent-ice">EST</span>
    </span>
  )
}

export default Logo
