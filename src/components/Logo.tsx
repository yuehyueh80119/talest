// Loads src/assets/logo.png if it exists; otherwise shows a text wordmark,
// so the build keeps working before the image is added.
const logoModules = import.meta.glob<string>('../assets/logo.png', {
  eager: true,
  import: 'default',
})
const logoSrc: string | undefined = Object.values(logoModules)[0]

interface LogoProps {
  className?: string
}

function Logo({ className = 'h-9' }: LogoProps) {
  if (logoSrc) {
    return <img src={logoSrc} alt="TALEST" className={`${className} w-auto`} />
  }

  return (
    <span className="font-display text-2xl font-bold tracking-[0.2em]">
      <span className="text-accent-fire">TAL</span>
      <span className="text-accent-ice">EST</span>
    </span>
  )
}

export default Logo
