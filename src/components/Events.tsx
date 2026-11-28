import { motion } from 'framer-motion'
import { ArrowUpRight, CalendarX, Clock, MapPin, Swords, Trophy, Users, type LucideIcon } from 'lucide-react'
import type { TeamEvent, TeamEventType } from '../types'
import { dateParts, daysFromToday, eventTypeLabels, parseDate } from '../utils/format'
import { allUpcomingEvents } from '../utils/results'
import SectionHeading from './SectionHeading'

// Only future events (today included), soonest first.
const upcoming = allUpcomingEvents()
  .filter((event) => daysFromToday(event.date) >= 0)
  .sort((a, b) => parseDate(a.date).getTime() - parseDate(b.date).getTime())

const typeStyles: Record<TeamEventType, { icon: LucideIcon; tag: string; accent: string }> = {
  tournament: {
    icon: Trophy,
    tag: 'border-accent-fire/50 bg-accent-fire/10 text-accent-fire',
    accent: 'from-accent-fire to-accent-fire-deep',
  },
  scrim: {
    icon: Swords,
    tag: 'border-accent-ice/50 bg-accent-ice/10 text-accent-ice',
    accent: 'from-accent-ice to-accent-ice-deep',
  },
  community: {
    icon: Users,
    tag: 'border-gilt/50 bg-gilt/10 text-gilt',
    accent: 'from-gilt to-[#8a6d3b]',
  },
}

const countdownLabel = (days: number) => (days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `In ${days} days`)

function EventCard({ event, isNext }: { event: TeamEvent; isNext: boolean }) {
  const { month, day, weekday, year } = dateParts(event.date)
  const style = typeStyles[event.type]
  const TypeIcon = style.icon
  const days = daysFromToday(event.date)

  return (
    <article
      className={`relative flex h-full overflow-hidden rounded-[10px] p-[2px] ${
        isNext
          ? 'bg-linear-to-br from-accent-fire via-gilt to-accent-ice shadow-[0_0_30px_-6px_rgb(201_168_106/0.5)]'
          : 'bg-linear-to-br from-frame-light/60 via-frame/30 to-frame-dark/60'
      }`}
    >
      <div className="flex w-full overflow-hidden rounded-[8px] bg-[#16181f] ring-1 ring-gilt/30 ring-inset">
        {/* Date block */}
        <div className="relative flex w-24 shrink-0 flex-col items-center justify-center border-r border-white/5 bg-linear-to-b from-[#1f222a] to-[#14161c] py-5 sm:w-28">
          <div className={`absolute inset-x-0 top-0 h-1 bg-linear-to-r ${style.accent}`} />
          <span className="font-serif text-xs font-semibold tracking-[0.25em] text-gilt">{month}</span>
          <span className="font-display text-4xl font-bold leading-none text-text-main">{day}</span>
          <span className="mt-1 text-xs text-text-muted">{weekday}</span>
          <span className="mt-0.5 font-display text-[10px] text-text-muted/60">{year}</span>
        </div>

        {/* Details */}
        <div className="flex min-w-0 flex-1 flex-col p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-sm border px-1.5 py-0.5 font-serif text-[11px] font-semibold ${style.tag}`}
            >
              <TypeIcon className="size-3" />
              {eventTypeLabels[event.type]}
            </span>
            <span className="font-display text-[11px] tracking-wider text-text-muted">
              {countdownLabel(days)}
            </span>
            {isNext && (
              <span className="ml-auto rounded-sm bg-linear-to-r from-accent-fire to-accent-fire-deep px-1.5 py-0.5 font-serif text-[10px] font-bold tracking-widest text-white">
                NEXT
              </span>
            )}
          </div>

          <h3 className="mt-2 font-serif text-lg font-semibold text-text-main">{event.title}</h3>

          <div className="mt-1.5 space-y-1 text-sm text-text-muted">
            {event.time && (
              <p className="flex items-center gap-1.5">
                <Clock className="size-3.5 shrink-0" />
                {event.time}
              </p>
            )}
            <p className="flex items-center gap-1.5">
              <MapPin className="size-3.5 shrink-0" />
              <span className="truncate">{event.location}</span>
            </p>
          </div>

          {(event.players?.length || event.link) && (
            <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-3">
              <div className="flex flex-wrap gap-1.5">
                {event.players?.map((player) => (
                  <span
                    key={player}
                    className="rounded-sm bg-white/5 px-2 py-0.5 font-display text-[11px] text-text-main/80"
                  >
                    {player}
                  </span>
                ))}
              </div>
              {event.link && (
                <a
                  href={event.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-serif text-xs font-semibold text-gilt transition hover:text-text-main"
                >
                  Event Info
                  <ArrowUpRight className="size-3.5" />
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  )
}

function Events() {
  return (
    <section id="events" className="relative scroll-mt-16 py-24">
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <SectionHeading eyebrow="SCHEDULE" title="Upcoming Events" />

        {upcoming.length === 0 ? (
          <div className="mx-auto mt-12 flex max-w-md flex-col items-center gap-3 rounded-sm border border-dashed border-frame/25 px-6 py-12 text-center text-text-muted">
            <CalendarX className="size-8 opacity-60" />
            <p className="font-serif">No events scheduled yet. Stay tuned.</p>
          </div>
        ) : (
          <ul className="mt-12 grid gap-5 md:grid-cols-2">
            {upcoming.map((event, index) => (
              <motion.li
                key={event.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '0px 0px -20px 0px' }}
                transition={{ duration: 0.5, delay: (index % 2) * 0.1 }}
                whileHover={{ y: -4 }}
              >
                <EventCard event={event} isNext={index === 0} />
              </motion.li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

export default Events
