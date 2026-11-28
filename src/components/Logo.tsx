// Loads src/assets/logo.opt.png (full lockup) and logo-mark.opt.png (emblem only) if they exist;
// otherwise shows a text wordmark, so the build keeps working without the images.
// The .opt.png files are smaller copies of the .png source art (lockup scaled to 168 px tall,
// 3x its largest on-screen size; 256-colour palette); regenerate them if the PNGs change.
// PNG rather than WebP: some Safari versions failed to show the WebP logos.
const logoModules = import.meta.glob<string>('../assets/{logo,logo-mark}.opt.png', {
  eager: true,
  import: 'default',
})
const findLogo = (name: string): string | undefined =>
  Object.entries(logoModules).find(([path]) => path.endsWith(`/${name}.opt.png`))?.[1]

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
    return <img src={src} alt="TALEST" decoding="async" className={`${className} w-auto`} />
  }

  return (
    <span className="font-serif text-2xl font-bold tracking-[0.15em]">
      <span className="text-accent-fire">TAL</span>
      <span className="text-accent-ice">EST</span>
    </span>
  )
}

export default Logo
