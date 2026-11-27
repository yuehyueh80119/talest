import { motion } from 'framer-motion'
import { ImageIcon } from 'lucide-react'
import { aboutContent } from '../data/about'
import SectionHeading from './SectionHeading'

// Loads src/assets/about.(jpg|jpeg|png|webp) if present; otherwise shows a placeholder frame.
const imageModules = import.meta.glob<string>('../assets/about.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
})
const aboutImage: string | undefined = Object.values(imageModules)[0]

function About() {
  const { eyebrow, title, body, imageAlt } = aboutContent

  return (
    <section id="about" className="relative scroll-mt-16 py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
        {/* Image: diagonal wipe from the fire corner */}
        <motion.div
          initial={{ clipPath: 'polygon(0 0, 0 0, 0 0, 0 0)', scale: 1.05 }}
          whileInView={{ clipPath: 'polygon(-20% -20%, 140% -20%, 120% 120%, -40% 120%)', scale: 1 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 1.1, ease: [0.65, 0, 0.35, 1] }}
          className="relative"
        >
          <div
            aria-hidden
            className="absolute -inset-3 rounded-xl bg-linear-to-br from-accent-fire/25 via-gilt/10 to-accent-ice/25 blur-2xl"
          />
          <div className="relative rounded-[12px] bg-linear-to-br from-frame-light via-frame to-frame-dark p-[5px] shadow-[inset_0_1px_0_rgb(255_255_255/0.6)]">
            <div className="aspect-[4/3] overflow-hidden rounded-[8px] bg-bg-secondary ring-1 ring-gilt/70 ring-inset">
              {aboutImage ? (
                <img src={aboutImage} alt={imageAlt} className="size-full object-cover" />
              ) : (
                <div className="flex size-full flex-col items-center justify-center gap-3 text-text-muted">
                  <ImageIcon className="size-12 opacity-50" />
                  <span className="font-serif text-sm tracking-widest">戰隊照片</span>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Text */}
        <div>
          <SectionHeading eyebrow={eyebrow} title={title} align="left" />
          <motion.p
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="mt-8 text-lg leading-loose text-text-muted"
          >
            {body}
          </motion.p>
        </div>
      </div>
    </section>
  )
}

export default About
