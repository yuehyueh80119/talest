import { motion } from 'framer-motion'
import { aboutContent } from '../data/about'
import AboutCarousel from './AboutCarousel'
import SectionHeading from './SectionHeading'

function About() {
  const { eyebrow, title, body, imageAlt } = aboutContent

  return (
    <section id="about" className="relative scroll-mt-16 py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
        {/* Image: slides in from the fire side with a light sweep. Only opacity and transforms
            are animated, so the photos stay visible even if the animation doesn't run. */}
        <motion.div
          initial={{ opacity: 0, x: -48, rotate: -2 }}
          whileInView={{ opacity: 1, x: 0, rotate: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative"
        >
          <div
            aria-hidden
            className="absolute -inset-3 rounded-xl bg-linear-to-br from-accent-fire/25 via-gilt/10 to-accent-ice/25 blur-2xl"
          />
          <div className="relative overflow-hidden rounded-[12px] bg-linear-to-br from-frame-light via-frame to-frame-dark p-[5px] shadow-[inset_0_1px_0_rgb(255_255_255/0.6)]">
            <AboutCarousel alt={imageAlt} />
            <motion.div
              aria-hidden
              initial={{ x: '-120%' }}
              whileInView={{ x: '120%' }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 1.1, delay: 0.3, ease: 'easeOut' }}
              className="pointer-events-none absolute inset-0 -skew-x-12 bg-linear-to-r from-transparent via-white/20 to-transparent"
            />
          </div>
        </motion.div>

        {/* Text */}
        <div>
          <SectionHeading eyebrow={eyebrow} title={title} align="left" />
          <motion.p
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '0px 0px -40px 0px' }}
            transition={{ duration: 0.5, delay: 0.2 }}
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
