import { useEffect, type RefObject } from 'react'

/**
 * Swipe a horizontal, scroll-snapped row of items with the page kept still.
 *
 * The row gets `touch-action: pan-y`, so the browser picks one direction at the start of each
 * touch: an upward/downward swipe scrolls the page as usual, a sideways swipe is left to this
 * hook, which moves the row with the finger and then glides to the nearest item (or the next
 * one after a quick flick). Without it, a slightly diagonal swipe moved the row and the page at
 * the same time. Mouse and pen input keep the row's normal scrolling.
 */
export function useSwipeRow(ref: RefObject<HTMLElement | null>, enabled: boolean) {
  useEffect(() => {
    const row = ref.current
    if (!row || !enabled) return

    row.style.touchAction = 'pan-y'

    let pointerId: number | null = null
    let startX = 0
    let startScroll = 0
    let lastX = 0
    let lastTime = 0
    let velocity = 0 // px per ms, positive = finger moving left
    let dragged = false
    let restoreSnap = 0

    // Scroll position that centres an item, as `snap-center` would
    const centreOf = (item: HTMLElement) =>
      item.offsetLeft - (row.clientWidth - item.offsetWidth) / 2

    const onDown = (event: PointerEvent) => {
      if (event.pointerType !== 'touch' || pointerId !== null) return
      pointerId = event.pointerId
      startX = lastX = event.clientX
      startScroll = row.scrollLeft
      lastTime = event.timeStamp
      velocity = 0
      dragged = false
      window.clearTimeout(restoreSnap)
      row.style.scrollSnapType = 'none' // free movement while the finger is down
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return
      const dx = event.clientX - startX
      if (Math.abs(dx) > 6) dragged = true
      row.scrollLeft = startScroll - dx
      const dt = event.timeStamp - lastTime
      if (dt > 0) velocity = 0.8 * ((lastX - event.clientX) / dt) + 0.2 * velocity
      lastX = event.clientX
      lastTime = event.timeStamp
    }

    const onUp = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return
      pointerId = null
      const items = Array.from(row.children) as HTMLElement[]
      if (items.length === 0) return

      // A quick flick moves one item on from where the swipe started; a slow drag settles on
      // the item nearest to where the row was let go
      const centres = items.map(centreOf)
      const nearest = (left: number) =>
        centres.reduce(
          (best, centre, i) => (Math.abs(centre - left) < Math.abs(centres[best] - left) ? i : best),
          0,
        )
      const moved = event.clientX - startX
      // (pointercancel: the browser took the gesture over, e.g. as a page scroll; just settle)
      const flick =
        event.type === 'pointerup' && Math.abs(velocity) > 0.35 && Math.abs(moved) > 20
      let index = flick ? nearest(startScroll) + Math.sign(velocity) : nearest(row.scrollLeft)
      index = Math.max(0, Math.min(items.length - 1, index))

      row.scrollTo({ left: centres[index], behavior: 'smooth' })
      // Put snapping back once the glide has finished
      restoreSnap = window.setTimeout(() => (row.style.scrollSnapType = ''), 450)
    }

    // A swipe that started on a card shouldn't also count as a tap that flips it
    const onClick = (event: MouseEvent) => {
      if (!dragged) return
      dragged = false
      event.preventDefault()
      event.stopPropagation()
    }

    row.addEventListener('pointerdown', onDown)
    row.addEventListener('pointermove', onMove)
    row.addEventListener('pointerup', onUp)
    row.addEventListener('pointercancel', onUp)
    row.addEventListener('click', onClick, true)
    return () => {
      window.clearTimeout(restoreSnap)
      row.style.touchAction = ''
      row.style.scrollSnapType = ''
      row.removeEventListener('pointerdown', onDown)
      row.removeEventListener('pointermove', onMove)
      row.removeEventListener('pointerup', onUp)
      row.removeEventListener('pointercancel', onUp)
      row.removeEventListener('click', onClick, true)
    }
  }, [ref, enabled])
}
