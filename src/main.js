import './style.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const isMobile = window.matchMedia('(max-width: 900px)').matches

document.querySelector('#app').innerHTML = `
  <div class="noise"></div>
  <div class="cursor" aria-hidden="true"><span>WATCH</span></div>

  <div class="live-indicator" data-cursor="ASAR IS PLAYING">
    <span class="dot"></span>
    <span>LIVE</span>
  </div>
  <canvas class="visualizer" width="180" height="60" aria-hidden="true"></canvas>

  <section class="entry" id="entry">
    <p class="entry-kicker">HEADPHONES ON? 🎧</p>
    <p class="entry-sub">TURN IT UP.</p>
    <button id="enter-show" data-cursor="ENTER THE SHOW">ENTER THE SHOW →</button>
    <div class="intro-flash" id="intro-flash" aria-hidden="true"></div>
  </section>

  <main id="stage" aria-hidden="true">
    <section class="hero" id="hero">
      <!-- {/* 🎥 REPLACE WITH ASAR LIVE VIDEO */} -->
      <video id="hero-video" class="hero-video" muted loop playsinline preload="metadata" poster="https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=1600&q=60" data-autopause>
        <source src="https://cdn.coverr.co/videos/coverr-auditorium-crowd-1579/1080p.mp4" type="video/mp4" />
      </video>
      <div class="hero-copy">
        <h1>ASAR</h1>
        <p>BOLLYWOOD × ROCK</p>
        <p>LIVE. LOUD. UNFORGETTABLE.</p>
        <div class="hero-cta">
          <a href="#crowd" data-cursor="WATCH">WATCH LIVE</a>
          <a href="#booking" data-cursor="LET'S PLAY">BOOK ASAR</a>
        </div>
      </div>
    </section>

    <section class="type-collision" id="collision">
      <h2 class="word bollywood">BOLLYWOOD</h2>
      <h2 class="word rock">ROCK</h2>
      <h2 class="word asar">ASAR</h2>
    </section>

    <section class="band" id="band">
      <p class="section-kicker">MEET THE FREQUENCIES</p>
      <!-- {/* 📸 REPLACE WITH ACTUAL ASAR MEMBER PHOTO */} -->
      <div class="member-layers" id="member-layers">
        <button class="member" data-instrument="VOCALS" data-cursor="SPOTLIGHT VOCALS">VOCALS</button>
        <button class="member" data-instrument="GUITAR" data-cursor="SPOTLIGHT GUITAR">GUITAR</button>
        <button class="member" data-instrument="DRUMS" data-cursor="SPOTLIGHT DRUMS">DRUMS</button>
        <button class="member" data-instrument="KEYS" data-cursor="SPOTLIGHT KEYS">KEYS</button>
        <button class="member" data-instrument="BASS" data-cursor="SPOTLIGHT BASS">BASS</button>
      </div>
    </section>

    <section class="crowd" id="crowd">
      <div class="crowd-fragments" id="crowd-fragments"></div>
      <!-- {/* 🎥 REPLACE WITH ASAR CROWD PERFORMANCE VIDEO */} -->
      <video class="crowd-video" muted loop playsinline preload="metadata" poster="https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?auto=format&fit=crop&w=1600&q=60" data-autopause>
        <source src="https://cdn.coverr.co/videos/coverr-live-concert-crowd-1578/1080p.mp4" type="video/mp4" />
      </video>
      <div class="crowd-copy">
        <h3>THE CROWD</h3>
        <h3>KNOWS.</h3>
      </div>
    </section>

    <section class="booking" id="booking">
      <p>GOT A STAGE?</p>
      <div class="booking-headline">
        <h3>LET'S</h3>
        <h3>MAKE</h3>
        <h3>SOME</h3>
        <h3>NOISE.</h3>
      </div>
      <form id="booking-form" class="booking-form">
        <input required name="name" placeholder="Name" />
        <input required type="email" name="email" placeholder="Email" />
        <input name="phone" placeholder="Phone / WhatsApp" />
        <input required name="eventType" placeholder="Event type" />
        <input required type="date" name="date" placeholder="Date" />
        <input required name="city" placeholder="City" />
        <input name="venue" placeholder="Venue" />
        <input type="number" min="1" name="guests" placeholder="Guests" />
        <textarea name="message" placeholder="Message"></textarea>
        <button type="submit" data-cursor="LET'S PLAY">LET'S PLAY →</button>
        <p class="booking-confirm" id="booking-confirm" hidden>
          REQUEST RECEIVED. We'll see you backstage.
        </p>
      </form>
      <!-- {/* 🔗 CONNECT BOOKING FORM TO BACKEND / EMAIL / WHATSAPP LATER */} -->
    </section>

    <section class="outro" id="outro">
      <h3>SEE YOU</h3>
      <h3>ON STAGE.</h3>
      <!-- {/* 🖼️ REPLACE WITH ASAR LOGO */} -->
      <div class="logo-mark">ASAR</div>
      <div class="outro-links">
        <a href="#booking" data-cursor="BOOK ASAR">BOOK ASAR</a>
        <a href="#" data-cursor="INSTAGRAM">INSTAGRAM</a>
        <a href="#" data-cursor="YOUTUBE">YOUTUBE</a>
      </div>
    </section>
  </main>

  <div class="spotlight" id="spotlight" hidden>
    <button class="spotlight-close" id="spotlight-close" aria-label="Close">×</button>
    <p class="spotlight-label">ASAR</p>
    <h3 id="spotlight-title"></h3>
  </div>

  <audio id="asar-audio" preload="metadata" crossorigin="anonymous">
    <!-- {/* 🎵 REPLACE WITH ASAR LIVE AUDIO */} -->
    <source src="https://cdn.pixabay.com/download/audio/2023/10/17/audio_c186edaf95.mp3?filename=epic-rock-amp-electronic-trailer-176907.mp3" type="audio/mpeg" />
  </audio>
`

class AudioReactiveEngine {
  constructor(audio) {
    this.audio = audio
    this.ctx = null
    this.analyser = null
    this.freqData = null
    this.timeData = null
    this.subscribers = new Set()
    this.raf = null
    this.simulate = false
    this.startedAt = 0
  }

  async start() {
    if (!this.ctx) {
      this.ctx = new window.AudioContext()
      this.analyser = this.ctx.createAnalyser()
      this.analyser.fftSize = 1024
      this.freqData = new Uint8Array(this.analyser.frequencyBinCount)
      this.timeData = new Uint8Array(this.analyser.fftSize)
      const source = this.ctx.createMediaElementSource(this.audio)
      source.connect(this.analyser)
      this.analyser.connect(this.ctx.destination)
    }

    await this.ctx.resume()
    this.startedAt = performance.now()

    try {
      await this.audio.play()
      this.simulate = false
    } catch {
      this.simulate = true
    }

    if (!this.raf) {
      this.tick()
    }
  }

  subscribe(callback) {
    this.subscribers.add(callback)
    return () => this.subscribers.delete(callback)
  }

  getBins() {
    if (this.simulate) {
      const t = (performance.now() - this.startedAt) * 0.001
      const bass = 0.2 + Math.max(0, Math.sin(t * 3.2)) * 0.6
      const mids = 0.25 + Math.max(0, Math.sin(t * 5.1 + 0.7)) * 0.5
      const highs = 0.15 + Math.max(0, Math.sin(t * 8.8 + 1.2)) * 0.45
      return { amplitude: (bass + mids + highs) / 3, bass, mids, highs }
    }

    this.analyser.getByteFrequencyData(this.freqData)
    this.analyser.getByteTimeDomainData(this.timeData)

    const nyquist = this.ctx.sampleRate / 2
    const rangeAverage = (fromHz, toHz) => {
      const from = Math.floor((fromHz / nyquist) * this.freqData.length)
      const to = Math.floor((toHz / nyquist) * this.freqData.length)
      let total = 0
      const end = Math.max(from + 1, to)
      for (let i = from; i < end; i += 1) total += this.freqData[i] || 0
      return (total / (end - from)) / 255
    }

    let amp = 0
    for (let i = 0; i < this.timeData.length; i += 1) {
      amp += Math.abs(this.timeData[i] - 128)
    }
    const amplitude = Math.min(1, amp / this.timeData.length / 64)

    return {
      amplitude,
      bass: rangeAverage(20, 140),
      mids: rangeAverage(140, 2000),
      highs: rangeAverage(2000, 9000),
    }
  }

  tick = () => {
    const bins = this.getBins()
    this.subscribers.forEach((fn) => fn(bins))
    this.raf = requestAnimationFrame(this.tick)
  }
}

const root = document.documentElement
const stage = document.getElementById('stage')
const entry = document.getElementById('entry')
const enterButton = document.getElementById('enter-show')
const audio = document.getElementById('asar-audio')
const introFlash = document.getElementById('intro-flash')
const heroVideo = document.getElementById('hero-video')
const engine = new AudioReactiveEngine(audio)

const visualizer = document.querySelector('.visualizer')
const vCtx = visualizer.getContext('2d')
let visualState = { amplitude: 0, bass: 0, mids: 0, highs: 0 }

engine.subscribe((bins) => {
  visualState = bins
  root.style.setProperty('--audio-amp', bins.amplitude.toFixed(3))
  root.style.setProperty('--audio-bass', bins.bass.toFixed(3))
  root.style.setProperty('--audio-mids', bins.mids.toFixed(3))
  root.style.setProperty('--audio-highs', bins.highs.toFixed(3))
})

const drawVisualizer = () => {
  if (!vCtx) return
  vCtx.clearRect(0, 0, visualizer.width, visualizer.height)
  vCtx.lineWidth = 1.2
  vCtx.strokeStyle = `rgba(255,255,255,${0.4 + visualState.highs * 0.5})`
  vCtx.beginPath()
  for (let x = 0; x <= visualizer.width; x += 6) {
    const y = visualizer.height / 2 + Math.sin(x * 0.05 + performance.now() * 0.006) * (3 + visualState.bass * 12)
    vCtx.lineTo(x, y)
  }
  vCtx.stroke()
  requestAnimationFrame(drawVisualizer)
}

drawVisualizer()

const introTimeline = () => {
  const tl = gsap.timeline()
  tl.set(entry, { pointerEvents: 'none' })
    .to(entry, { '--gatePulse': 0.25, duration: 0.1 })
    .to(entry, { '--gatePulse': 0, duration: 0.2 }, 0.1)
    .to(introFlash, { opacity: 0.16, duration: 0.08 }, 0.3)
    .to(introFlash, { opacity: 0, duration: 0.15 }, 0.4)
    .to(entry, { '--distort': 1, duration: 0.2 }, 0.4)
    .to(entry, { '--distort': 0, duration: 0.2 }, 0.65)
    .to(entry, { '--crowdFlash': 1, duration: 0.1 }, 0.6)
    .to(entry, { '--crowdFlash': 0, duration: 0.12 }, 0.75)
    .to(entry, { opacity: 0, duration: 0.35 }, 1.45)
    .set(entry, { display: 'none' }, 1.85)
    .set(stage, { attr: { 'aria-hidden': 'false' } }, 1.85)
    .add(() => {
      document.body.classList.add('show-stage')
      if (!prefersReducedMotion) heroVideo.play().catch(() => {})
    }, 1.85)
}

enterButton.addEventListener('click', async () => {
  await engine.start()
  introTimeline()
})

if (!prefersReducedMotion) {
  gsap.fromTo('.hero-video',
    { clipPath: 'inset(0 49% 0 49%) scale(1.12)' },
    {
      clipPath: 'inset(0 0% 0 0%) scale(1)',
      duration: 1.1,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: '+=400',
        scrub: true,
      },
    })

  gsap.timeline({
    scrollTrigger: {
      trigger: '.type-collision',
      start: 'top center',
      end: '+=800',
      scrub: true,
      pin: true,
    },
  })
    .fromTo('.bollywood', { scaleX: 1, letterSpacing: '0.01em' }, { scaleX: 1.6, letterSpacing: '0.16em' })
    .to('.bollywood', { xPercent: -40, opacity: 0.25 }, 0.45)
    .fromTo('.rock', { xPercent: 70, opacity: 0.1 }, { xPercent: 0, opacity: 1 }, 0.45)
    .fromTo('.asar', { opacity: 0, scale: 0.75 }, { opacity: 1, scale: 1 }, 0.72)

  gsap.to('.booking-headline h3', {
    yPercent: -22,
    stagger: 0.09,
    scrollTrigger: {
      trigger: '.booking',
      start: 'top 75%',
      end: 'bottom bottom',
      scrub: true,
    },
  })
}

const cursor = document.querySelector('.cursor')
if (!isMobile && !prefersReducedMotion) {
  document.body.classList.add('cursor-enabled')

  window.addEventListener('pointermove', (event) => {
    cursor.style.transform = `translate(${event.clientX}px, ${event.clientY}px) scale(${1 + visualState.amplitude * 0.35})`
  })

  document.querySelectorAll('[data-cursor]').forEach((el) => {
    el.addEventListener('pointerenter', () => {
      cursor.classList.add('active')
      cursor.querySelector('span').textContent = el.dataset.cursor || 'WATCH'
    })
    el.addEventListener('pointerleave', () => {
      cursor.classList.remove('active')
      cursor.querySelector('span').textContent = 'WATCH'
    })
  })
}

const layers = document.getElementById('member-layers')
layers?.addEventListener('pointermove', (event) => {
  if (isMobile) return
  const rect = layers.getBoundingClientRect()
  const offsetX = (event.clientX - rect.left) / rect.width - 0.5
  const offsetY = (event.clientY - rect.top) / rect.height - 0.5
  layers.querySelectorAll('.member').forEach((el, index) => {
    const depth = (index + 1) * 8
    gsap.to(el, { x: offsetX * depth, y: offsetY * depth, duration: 0.25, overwrite: true })
  })
})

const spotlight = document.getElementById('spotlight')
const spotlightTitle = document.getElementById('spotlight-title')
const spotlightClose = document.getElementById('spotlight-close')
document.querySelectorAll('.member').forEach((member) => {
  member.addEventListener('click', () => {
    spotlightTitle.textContent = member.dataset.instrument || ''
    spotlight.hidden = false
    gsap.fromTo(spotlight, { opacity: 0 }, { opacity: 1, duration: 0.3 })
  })
})

spotlightClose?.addEventListener('click', () => {
  gsap.to(spotlight, {
    opacity: 0,
    duration: 0.24,
    onComplete: () => {
      spotlight.hidden = true
      spotlight.removeAttribute('style')
    },
  })
})

const fragmentHost = document.getElementById('crowd-fragments')
for (let i = 0; i < 120; i += 1) {
  const piece = document.createElement('span')
  piece.className = 'fragment'
  const col = i % 12
  const row = Math.floor(i / 12)
  piece.style.backgroundPosition = `${(col / 11) * 100}% ${(row / 9) * 100}%`
  fragmentHost.append(piece)
}

if (!prefersReducedMotion) {
  gsap.to('.fragment', {
    x: () => gsap.utils.random(-260, 260),
    y: () => gsap.utils.random(-180, 180),
    opacity: 0.15,
    stagger: { each: 0.003, from: 'random' },
    scrollTrigger: {
      trigger: '.crowd',
      start: 'top 68%',
      end: 'bottom center',
      scrub: true,
    },
  })
}

const bookingForm = document.getElementById('booking-form')
const bookingConfirm = document.getElementById('booking-confirm')
bookingForm?.addEventListener('submit', (event) => {
  event.preventDefault()
  bookingConfirm.hidden = false
  bookingForm.reset()
})

const videos = document.querySelectorAll('video[data-autopause]')
const io = new IntersectionObserver((entries) => {
  entries.forEach((entryData) => {
    const video = entryData.target
    if (entryData.isIntersecting) {
      video.play().catch(() => {})
    } else {
      video.pause()
    }
  })
}, { threshold: 0.25 })
videos.forEach((video) => io.observe(video))
