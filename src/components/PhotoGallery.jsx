/**
 * src/components/PhotoGallery.jsx
 * ──────────────────────────────────────────────
 * Horizontal sliding gallery for still photography.
 * - Placed above the videos section
 * - Smooth horizontal scroll-snap track + drag & arrow controls
 * - No titles or captions on any image
 * - Click any image to view in a clean full-screen lightbox
 * ──────────────────────────────────────────────
 */
import { useRef, useState, useEffect, useCallback } from 'react'
import { gsap } from '../utils/gsap.js'
import FilmGrain from './FilmGrain.jsx'
import { galleryImages } from '../data/images.js'

export default function PhotoGallery() {
  const sectionRef = useRef(null)
  const trackRef   = useRef(null)
  const headerRef  = useRef(null)

  const [activeIndex,   setActiveIndex]   = useState(0)
  const [lightboxIndex, setLightboxIndex] = useState(null)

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
    if (!track || galleryImages.length === 0) return

    const slides = track.querySelectorAll('[data-gallery-slide]')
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
    if (!track || galleryImages.length === 0) return

    const clamped = Math.max(0, Math.min(index, galleryImages.length - 1))
    const slides = track.querySelectorAll('[data-gallery-slide]')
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

  /* ── Lightbox keyboard navigation ── */
  useEffect(() => {
    if (lightboxIndex === null) return

    document.body.classList.add('no-scroll')
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxIndex(null)
      if (e.key === 'ArrowRight') {
        setLightboxIndex((i) => (i + 1) % galleryImages.length)
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((i) => (i - 1 + galleryImages.length) % galleryImages.length)
      }
    }

    window.addEventListener('keydown', onKey)
    return () => {
      document.body.classList.remove('no-scroll')
      window.removeEventListener('keydown', onKey)
    }
  }, [lightboxIndex])

  const hasImages = galleryImages.length > 0

  return (
    <>
      <section
        id="gallery"
        ref={sectionRef}
        className="section-dark grain-dark relative overflow-hidden"
        style={{
          padding: '100px 0 90px',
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
              Still Frames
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
              Photo{' '}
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

          {hasImages && (
            <div className="flex items-center gap-4">
              <span
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '0.7rem',
                  letterSpacing: '0.18em',
                  color: 'rgba(255,255,255,0.45)',
                }}
              >
                {String(activeIndex + 1).padStart(2, '0')} / {String(galleryImages.length).padStart(2, '0')}
              </span>

              <div className="flex items-center gap-2">
                <ArrowButton
                  label="Previous photo"
                  direction="left"
                  disabled={activeIndex === 0}
                  onClick={() => scrollToSlide(activeIndex - 1)}
                />
                <ArrowButton
                  label="Next photo"
                  direction="right"
                  disabled={activeIndex === galleryImages.length - 1}
                  onClick={() => scrollToSlide(activeIndex + 1)}
                />
              </div>
            </div>
          )}
        </div>

        {/* ── Sliding Track ── */}
        {hasImages ? (
          <>
            <div
              ref={trackRef}
              onScroll={handleScroll}
              onMouseDown={onMouseDown}
              onMouseMove={onMouseMove}
              onMouseUp={onMouseUpOrLeave}
              onMouseLeave={onMouseUpOrLeave}
              className="relative z-10 flex items-center gap-5 md:gap-7 overflow-x-auto select-none"
              style={{
                padding: '0 clamp(1.25rem, 8vw, 10rem) 1rem',
                scrollSnapType: 'x mandatory',
                WebkitOverflowScrolling: 'touch',
                scrollbarWidth: 'none',
                msOverflowStyle: 'none',
                cursor: 'grab',
              }}
            >
              {galleryImages.map((img, i) => (
                <div
                  key={img.id}
                  data-gallery-slide
                  onClick={() => {
                    if (!dragState.current.moved) setLightboxIndex(i)
                  }}
                  className="group relative flex-shrink-0 overflow-hidden"
                  style={{
                    flex: '0 0 min(84vw, 760px)',
                    aspectRatio: '16 / 10',
                    borderRadius: '1.5rem',
                    background: '#111',
                    border: '1px solid rgba(255,255,255,0.08)',
                    boxShadow: '0 16px 50px rgba(0,0,0,0.55)',
                    scrollSnapAlign: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <img
                    src={img.src}
                    alt=""
                    loading="lazy"
                    draggable="false"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      display: 'block',
                      transition: 'transform 0.55s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                    }}
                    className="group-hover:scale-[1.03]"
                  />
                </div>
              ))}
            </div>

            {/* Dot indicators */}
            {galleryImages.length > 1 && (
              <div className="relative z-10 flex justify-center gap-2 mt-6">
                {galleryImages.map((img, i) => {
                  const isActive = i === activeIndex
                  return (
                    <button
                      key={img.id}
                      type="button"
                      aria-label={`Go to photo ${i + 1}`}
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
          </>
        ) : (
          /* Empty state until images are dropped into public/assets/images/ */
          <div
            className="relative z-10"
            style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 2rem' }}
          >
            <div
              style={{
                width: '100%',
                aspectRatio: '16 / 7',
                minHeight: '220px',
                borderRadius: '1.5rem',
                border: '1px dashed rgba(255,255,255,0.16)',
                background: 'rgba(255,255,255,0.02)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                padding: '2rem',
                textAlign: 'center',
              }}
            >
              <span className="corner-label-dark" style={{ color: 'rgba(255,255,255,0.45)' }}>
                Horizontal Gallery Ready
              </span>
              <p
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '0.8rem',
                  color: 'rgba(255,255,255,0.35)',
                }}
              >
                Add images to <code style={{ color: 'rgba(255,255,255,0.65)' }}>public/assets/images/</code> to display them here.
              </p>
            </div>
          </div>
        )}
      </section>

      {/* ── Full-screen Image Lightbox (no titles) ── */}
      {lightboxIndex !== null && galleryImages[lightboxIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxIndex(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 100,
            background: 'rgba(0,0,0,0.94)',
            backdropFilter: 'blur(10px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'relative',
              maxWidth: 'min(92vw, 1200px)',
              maxHeight: '88dvh',
              borderRadius: '1.25rem',
              overflow: 'hidden',
              background: '#000',
              boxShadow: '0 32px 100px rgba(0,0,0,0.9)',
            }}
          >
            <img
              src={galleryImages[lightboxIndex].src}
              alt=""
              style={{
                maxWidth: '92vw',
                maxHeight: '88dvh',
                objectFit: 'contain',
                display: 'block',
              }}
            />

            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close image"
              style={{
                position: 'absolute',
                top: 12,
                right: 12,
                width: 36,
                height: 36,
                borderRadius: '50%',
                background: 'rgba(0,0,0,0.55)',
                backdropFilter: 'blur(6px)',
                border: '1px solid rgba(255,255,255,0.2)',
                color: '#fff',
                fontSize: '1rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              ✕
            </button>
          </div>
        </div>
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
