/**
 * src/components/VerticalGrid.jsx
 * ──────────────────────────────────────────────
 * Horizontal sliding gallery for vertical 9:16 video reels.
 * - Matches PhotoGallery layout: header + counter + arrow controls
 * - Smooth horizontal scroll-snap track + drag & dot indicators
 * - Hover: hovered card scales up; all others dim
 * - Click: opens Lightbox
 * ──────────────────────────────────────────────
 */
import { useRef, useEffect, useState, useCallback } from 'react'
import { gsap } from '../utils/gsap.js'
import FilmGrain   from './FilmGrain.jsx'
import VideoCard   from './VideoCard.jsx'
import Lightbox    from './Lightbox.jsx'
import { verticalVideos } from '../data/videos.js'

export default function VerticalGrid() {
  const sectionRef = useRef(null)
  const headerRef  = useRef(null)
  const trackRef   = useRef(null)
  const cardRefs   = useRef([])

  const [playingId,     setPlayingId]     = useState(null)
  const [lightboxVideo, setLightboxVideo] = useState(null)
  const [activeIndex,   setActiveIndex]   = useState(0)

  /* Drag-to-scroll state */
  const dragState = useRef({ isDown: false, startX: 0, scrollLeft: 0, moved: false })

  /* ── Entrance animation ── */
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced || !sectionRef.current || !headerRef.current) return

    const ctx = gsap.context(() => {
      gsap.from(headerRef.current, {
        y: 40,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
          toggleActions: 'play none none none',
        },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  /* ── Track active slide on scroll ── */
  const handleScroll = useCallback(() => {
    const track = trackRef.current
    if (!track || verticalVideos.length === 0) return

    const slides = track.querySelectorAll('[data-video-slide]')
    if (!slides.length) return

    const trackCenter = track.scrollLeft + track.clientWidth / 2
    let closestIdx = 0
    let minDist = Infinity

    slides.forEach((slide, i) => {
      const slideCenter = slide.offsetLeft + slide.offsetWidth / 2
      const dist = Math.abs(trackCenter - slideCenter)
      if (dist < minDist) {
        minDist = dist
        closestIdx = i
      }
    })

    setActiveIndex(closestIdx)
  }, [])

  /* ── Scroll to a specific slide ── */
  const scrollToSlide = useCallback((index) => {
    const track = trackRef.current
    if (!track || verticalVideos.length === 0) return

    const clamped = Math.max(0, Math.min(index, verticalVideos.length - 1))
    const slides = track.querySelectorAll('[data-video-slide]')
    const target = slides[clamped]
    if (!target) return

    const left = target.offsetLeft - (track.clientWidth - target.offsetWidth) / 2
    track.scrollTo({ left, behavior: 'smooth' })
  }, [])

  /* ── Mouse drag-to-scroll ── */
  const onMouseDown = (e) => {
    const track = trackRef.current
    if (!track) return
    dragState.current = {
      isDown: true,
      startX: e.pageX - track.offsetLeft,
      scrollLeft: track.scrollLeft,
      moved: false,
    }
  }

  const onMouseMove = (e) => {
    if (!dragState.current.isDown || !trackRef.current) return
    const x = e.pageX - trackRef.current.offsetLeft
    const walk = (x - dragState.current.startX) * 1.4
    if (Math.abs(walk) > 6) dragState.current.moved = true
    trackRef.current.scrollLeft = dragState.current.scrollLeft - walk
  }

  const onMouseUpOrLeave = () => {
    dragState.current.isDown = false
  }

  /* ── Hover dim logic: dim all cards except the hovered one ── */
  const handleHoverEnter = (hoveredIdx) => {
    cardRefs.current.forEach((card, i) => {
      if (!card) return
      gsap.to(card, {
        opacity: i === hoveredIdx ? 1 : 0.45,
        scale:   i === hoveredIdx ? 1.03 : 0.97,
        duration: 0.35,
        ease:    'power2.out',
      })
    })
  }
  const handleHoverLeave = () => {
    cardRefs.current.forEach((card) => {
      if (!card) return
      gsap.to(card, {
        opacity: 1,
        scale:   1,
        duration: 0.35,
        ease:    'power2.out',
      })
    })
  }

  return (
    <>
      <section
        id="reels"
        ref={sectionRef}
        className="section-dark grain-dark relative overflow-hidden"
        style={{
          padding: '90px 0 100px',
          background: 'var(--color-charcoal)',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        <FilmGrain opacity={0.10} />

        {/* ── Header + Controls ── */}
        <div
          ref={headerRef}
          className="relative z-10 flex flex-wrap items-end justify-between gap-6"
          style={{ maxWidth: '1280px', margin: '0 auto 2.5rem', padding: '0 2rem' }}
        >
          <div>
            <p className="corner-label-dark" style={{ marginBottom: '0.85rem' }}>
              Motion Reels
            </p>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(2.5rem, 6vw, 4.75rem)',
                color: '#fff',
                textTransform: 'uppercase',
                lineHeight: 0.92,
                letterSpacing: '0.01em',
              }}
            >
              Video{' '}
              <em
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontStyle: 'italic',
                  color: 'var(--color-red-dusty)',
                  fontWeight: 400,
                }}
              >
                Gallery
              </em>
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <span
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '0.7rem',
                letterSpacing: '0.18em',
                color: 'rgba(255,255,255,0.45)',
              }}
            >
              {String(activeIndex + 1).padStart(2, '0')} / {String(verticalVideos.length).padStart(2, '0')}
            </span>

            <div className="flex items-center gap-2">
              <ArrowButton
                label="Previous video"
                direction="left"
                disabled={activeIndex === 0}
                onClick={() => scrollToSlide(activeIndex - 1)}
              />
              <ArrowButton
                label="Next video"
                direction="right"
                disabled={activeIndex === verticalVideos.length - 1}
                onClick={() => scrollToSlide(activeIndex + 1)}
              />
            </div>
          </div>
        </div>

        {/* ── Sliding Track ── */}
        <div
          ref={trackRef}
          onScroll={handleScroll}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUpOrLeave}
          onMouseLeave={onMouseUpOrLeave}
          className="relative z-10 flex items-center gap-5 md:gap-7 overflow-x-auto select-none"
          style={{
            padding: '0 clamp(1.25rem, 6vw, 6rem) 1rem',
            scrollSnapType: 'x mandatory',
            WebkitOverflowScrolling: 'touch',
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            cursor: 'grab',
          }}
        >
          {verticalVideos.map((video, i) => (
            <div
              key={video.id}
              data-video-slide
              ref={(el) => (cardRefs.current[i] = el)}
              onMouseEnter={() => handleHoverEnter(i)}
              onMouseLeave={handleHoverLeave}
              style={{
                flex: '0 0 clamp(250px, 68vw, 320px)',
                scrollSnapAlign: 'center',
              }}
            >
              <VideoCard
                video={video}
                index={i}
                playingId={playingId}
                onPlay={setPlayingId}
                onOpen={(v) => {
                  if (!dragState.current.moved) setLightboxVideo(v)
                }}
              />
            </div>
          ))}
        </div>

        {/* Dot indicators */}
        {verticalVideos.length > 1 && (
          <div className="relative z-10 flex justify-center gap-2 mt-6">
            {verticalVideos.map((video, i) => {
              const isActive = i === activeIndex
              return (
                <button
                  key={video.id}
                  type="button"
                  aria-label={`Go to video ${i + 1}`}
                  onClick={() => scrollToSlide(i)}
                  style={{
                    width: isActive ? 24 : 7,
                    height: 7,
                    borderRadius: '999px',
                    background: isActive ? 'var(--color-red)' : 'rgba(255,255,255,0.22)',
                    border: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    transition: 'width 0.3s ease, background 0.3s ease',
                  }}
                />
              )
            })}
          </div>
        )}
      </section>

      {/* Lightbox modal */}
      {lightboxVideo && (
        <Lightbox
          video={lightboxVideo}
          onClose={() => setLightboxVideo(null)}
        />
      )}
    </>
  )
}

function ArrowButton({ label, direction, disabled, onClick }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      style={{
        width: 42,
        height: 42,
        borderRadius: '50%',
        border: '1px solid rgba(255,255,255,0.16)',
        background: disabled ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.08)',
        color: disabled ? 'rgba(255,255,255,0.25)' : '#fff',
        cursor: disabled ? 'default' : 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '1rem',
        transition: 'background 0.2s, border-color 0.2s, transform 0.2s',
      }}
      onMouseEnter={(e) => {
        if (!disabled) {
          e.currentTarget.style.background = 'var(--color-red)'
          e.currentTarget.style.borderColor = 'var(--color-red)'
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = disabled ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.08)'
        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.16)'
      }}
    >
      {direction === 'left' ? '←' : '→'}
    </button>
  )
}
