import { useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { toBlob } from 'html-to-image'
import { ArrowRight, Award, BookOpen, BriefcaseBusiness, CalendarDays, Check, CheckCircle2, CircleUserRound, ClipboardList, Globe, GraduationCap, IdCard, LoaderCircle, MapPin, Phone, ShieldCheck, UserRound } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { useSearchParams } from 'react-router-dom'
import { z } from 'zod'
import { Brand } from '../components/Brand'
import { ErrorNotice } from '../components/Feedback'
import instagramQr from '../assets/gtec-instagram-qr.jpg'
import instagramLogo from '../assets/instagram.svg'
import whatsappLogo from '../assets/whatsapp.svg'
import { errorMessage } from '../lib/error-message'
import { getSubmissionToken, submitGconRegistration } from '../lib/registrations'
import type { getPublicForm } from '../lib/registrations'

const destinations = [
  { code: 'UK', airport: 'LON', name: 'United Kingdom', flag: '🇬🇧', note: 'High Visa Rate' },
  { code: 'DE', airport: 'BER', name: 'Germany', flag: '🇩🇪', note: 'Low/No Tuition' },
  { code: 'IE', airport: 'DUB', name: 'Ireland', flag: '🇮🇪', note: 'Tech HQ Hub' },
  { code: 'CA', airport: 'YYZ', name: 'Canada', flag: '🇨🇦', note: 'Post-Study Work' },
  { code: 'AU', airport: 'SYD', name: 'Australia', flag: '🇦🇺', note: 'High Salary' },
  { code: 'EU', airport: 'EUR', name: 'Europe / Undecided', flag: '🇪🇺', note: 'Explore Options' },
]

const statuses = [
  { value: 'Final Year Student', label: 'Final Year', Icon: BookOpen },
  { value: 'Graduated', label: 'Graduated', Icon: Award },
  { value: 'Working Professional', label: 'Working', Icon: BriefcaseBusiness },
]

const intakes = ['May 2027', 'Sept 2027', 'Jan 2028']

const passengerSchema = z.object({
  full_name: z.string().trim().min(2, 'Enter your full name'),
  whatsapp_number: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
})

type PassengerValues = z.infer<typeof passengerSchema>
type Destination = (typeof destinations)[number]
type PublicForm = NonNullable<Awaited<ReturnType<typeof getPublicForm>>>

export function GconBoardingPass({ form }: { form: PublicForm }) {
  const [searchParams] = useSearchParams()
  const [step, setStep] = useState(1)
  const [destination, setDestination] = useState<Destination | null>(null)
  const [status, setStatus] = useState('')
  const [intake, setIntake] = useState('')
  const [selectedPrize, setSelectedPrize] = useState('')
  const [passId, setPassId] = useState('')
  const [passengerName, setPassengerName] = useState('')
  const [registrationId, setRegistrationId] = useState('')
  const [scratchUnlocked, setScratchUnlocked] = useState(false)
  const [scratchPercent, setScratchPercent] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const scratchCanvas = useRef<HTMLCanvasElement>(null)
  const scratchContext = useRef<CanvasRenderingContext2D | null>(null)
  const contentRef = useRef<HTMLElement>(null)
  const boardingPassRef = useRef<HTMLElement>(null)
  const isScratching = useRef(false)
  const confettiCanvas = useRef<HTMLCanvasElement>(null)
  const {
    register,
    handleSubmit,
    reset: resetPassenger,
    formState: { errors },
  } = useForm<PassengerValues>({ resolver: zodResolver(passengerSchema) })

  useEffect(() => {
    contentRef.current?.scrollTo({ top: 0, behavior: 'auto' })
  }, [step])

  useEffect(() => {
    if (step !== 3) return
    const canvas = scratchCanvas.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return
    scratchContext.current = context

    const drawFoil = () => {
      const bounds = canvas.getBoundingClientRect()
      if (!bounds.width || !bounds.height) return
      const ratio = window.devicePixelRatio || 1
      canvas.width = Math.round(bounds.width * ratio)
      canvas.height = Math.round(bounds.height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      const gradient = context.createLinearGradient(0, 0, bounds.width, bounds.height)
      gradient.addColorStop(0, '#0A4FB0')
      gradient.addColorStop(0.3, '#1273DE')
      gradient.addColorStop(0.5, '#6CC4F8')
      gradient.addColorStop(0.7, '#1273DE')
      gradient.addColorStop(1, '#0A4FB0')
      context.globalCompositeOperation = 'source-over'
      context.fillStyle = gradient
      context.fillRect(0, 0, bounds.width, bounds.height)
      context.fillStyle = 'rgba(255,255,255,.15)'
      for (let x = 0; x < bounds.width; x += 12) {
        for (let y = 0; y < bounds.height; y += 12) {
          context.beginPath()
          context.arc(x, y, 2, 0, Math.PI * 2)
          context.fill()
        }
      }
      context.fillStyle = '#FFFFFF'
      context.font = "800 14px 'Plus Jakarta Sans Variable', sans-serif"
      context.textAlign = 'center'
      context.fillText('✨ SCRATCH WITH THUMB HERE ✨', bounds.width / 2, bounds.height / 2 + 5)
    }

    drawFoil()
    const observer = new ResizeObserver(drawFoil)
    observer.observe(canvas)
    return () => {
      observer.disconnect()
      scratchContext.current = null
      isScratching.current = false
    }
  }, [step])

  useEffect(() => {
    if (!scratchUnlocked) return
    const canvas = confettiCanvas.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return
    const ratio = window.devicePixelRatio || 1
    canvas.width = window.innerWidth * ratio
    canvas.height = window.innerHeight * ratio
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    const colors = ['#1273DE', '#0B5BC4', '#5AB8F5', '#BFE3FF', '#E31E24']
    const particles = Array.from({ length: 70 }, () => ({
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
      vx: (Math.random() - 0.5) * 12,
      vy: (Math.random() - 0.7) * 14,
      size: Math.random() * 8 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 10,
    }))
    let startTime = 0
    let animationFrame = 0
    const animate = (time: number) => {
      if (!startTime) startTime = time
      if (time - startTime > 2500) {
        context.clearRect(0, 0, window.innerWidth, window.innerHeight)
        return
      }
      context.clearRect(0, 0, window.innerWidth, window.innerHeight)
      particles.forEach((particle) => {
        particle.x += particle.vx
        particle.y += particle.vy
        particle.vy += 0.3
        particle.rotation += particle.rotationSpeed
        context.save()
        context.translate(particle.x, particle.y)
        context.rotate((particle.rotation * Math.PI) / 180)
        context.fillStyle = particle.color
        context.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size)
        context.restore()
      })
      animationFrame = requestAnimationFrame(animate)
    }
    animationFrame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(animationFrame)
  }, [scratchUnlocked])

  function scratch(event: ReactPointerEvent<HTMLCanvasElement>) {
    const canvas = event.currentTarget
    const context = scratchContext.current
    if (!isScratching.current || scratchUnlocked || !context) return
    const bounds = canvas.getBoundingClientRect()
    context.globalCompositeOperation = 'destination-out'
    context.beginPath()
    context.arc(event.clientX - bounds.left, event.clientY - bounds.top, 24, 0, Math.PI * 2)
    context.fill()
    context.globalCompositeOperation = 'source-over'
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data
    let transparent = 0
    let sampled = 0
    for (let index = 3; index < pixels.length; index += 16) {
      sampled += 1
      if (pixels[index] === 0) transparent += 1
    }
    const percentage = Math.round((transparent / sampled) * 100)
    setScratchPercent(percentage)
    if (percentage >= 35) revealScratch()
  }

  function revealScratch() {
    if (scratchUnlocked) return
    setScratchUnlocked(true)
    setScratchPercent(100)
  }

  async function saveRegistration(values: PassengerValues) {
    if (!destination || !status || !intake || isSubmitting) return
    setIsSubmitting(true)
    setError('')
    try {
      if (form.id === 'gcon-preview') {
        setPassengerName(values.full_name.trim())
        setPassId(`GCON-26-${crypto.randomUUID().slice(0, 8).toUpperCase()}`)
        setSelectedPrize('₹50 Lakh Scholarship Pool Offer')
        setRegistrationId('preview-registration')
        setStep(3)
        return
      }
      const saved = await submitGconRegistration(
        form.slug,
        {
          destination: destination.name,
          status,
          intake,
          full_name: values.full_name.trim(),
          whatsapp_number: values.whatsapp_number,
        },
        searchParams.get('source') || 'direct',
        getSubmissionToken(form.slug, 'gcon-2026'),
      )
      const savedDestination = destinations.find((item) => item.name === saved.destination && item.airport === saved.destinationCode)
      if (!savedDestination) throw new Error('The saved destination is not recognized.')
      setDestination(savedDestination)
      setStatus(saved.status)
      setIntake(saved.intake)
      setPassengerName(saved.fullName)
      setPassId(saved.passId)
      setSelectedPrize(saved.prize)
      setRegistrationId(saved.id)
      setStep(3)
    } catch (cause) {
      setError(errorMessage(cause, 'Your registration could not be submitted. Please try again.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  function resetFlow(confirmRestart = true) {
    if (isSubmitting) return
    if (confirmRestart && registrationId && !window.confirm('Start a new GCON registration? Your submitted registration will remain saved.')) return
    if (registrationId) sessionStorage.removeItem(`gtec-submit:gcon-2026:${form.slug}`)
    setStep(1)
    setDestination(null)
    setStatus('')
    setIntake('')
    setSelectedPrize('')
    setPassId('')
    setPassengerName('')
    setRegistrationId('')
    setScratchUnlocked(false)
    setScratchPercent(0)
    setError('')
    resetPassenger()
  }

  async function downloadPass() {
    setError('')
    const element = boardingPassRef.current
    try {
      if (!element) throw new Error('Unable to prepare the boarding pass image.')
      element.classList.add('is-exporting')
      const blob = await toBlob(element, {
        backgroundColor: '#ffffff',
        cacheBust: true,
        pixelRatio: 2,
        style: { animation: 'none', transform: 'none' },
      })
      if (!blob) throw new Error('The boarding pass image could not be created.')
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = `GCON-BoardingPass-${passId}.png`
      anchor.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (cause) {
      setError(errorMessage(cause, 'Unable to download your boarding pass.'))
    } finally {
      element?.classList.remove('is-exporting')
    }
  }

  const isScholarshipPrize = selectedPrize === '₹50 Lakh Scholarship Pool Offer'
  const stepTitles = ['Your Study Goals', 'Passenger Details', 'Scratch & Win Perk', 'Your Boarding Pass']
  const stepSubtitles = [
    'Help us understand your study abroad plan to guide you better.',
    'Enter your details to continue your scholarship registration.',
    'Scratch the card to reveal your coupon.',
    'Your digital boarding pass is ready.',
  ]

  return (
    <div className="gcon-viewport">
      <div className="gcon-frame">
        <canvas ref={confettiCanvas} className="gcon-confetti" aria-hidden="true" />
        <header className="gcon-header">
          <div className="gcon-brand-row">
            <Brand />
            <button type="button" className="icon-button gcon-reset" title="Restart Experience" onClick={() => resetFlow()} disabled={isSubmitting}>
              <ShieldCheck size={17} />
            </button>
          </div>
          <div className="gcon-header-title">
            <div>
              <span>STEP {step} OF 4</span>
              <h1>{stepTitles[step - 1]}</h1>
              <p>{stepSubtitles[step - 1]}</p>
            </div>
          </div>
          <div className="gcon-progress">
            <div className="gcon-progress-label"><span>Step {step}: {stepTitles[step - 1]}</span><span>{step} / 4</span></div>
            <div className="gcon-progress-track"><div style={{ width: `${step * 25}%` }} /></div>
          </div>
        </header>

        <main ref={contentRef} className="gcon-content">
          {step === 1 && (
            <section className="gcon-step gcon-step-goals">
              <section className="gcon-select-group">
                <label className="gcon-select-label"><span className="gcon-label-icon"><MapPin size={23} /></span><span className="gcon-label-copy"><strong>Select Target Destination</strong><small>Where do you plan to study?</small></span></label>
                <div className="gcon-destination-grid">
                  {destinations.map((item) => (
                    <button
                      type="button"
                      key={item.code}
                      aria-pressed={destination?.code === item.code}
                      className={`gcon-destination ${destination?.code === item.code ? 'selected' : ''}`}
                      onClick={() => setDestination(item)}
                    >
                      {/* ponytail: flag images from flagcdn because Windows has no flag emoji; the emoji alt shows if the CDN is unreachable. Bundle SVGs locally if that matters. */}
                      <img className="gcon-destination-flag" src={`https://flagcdn.com/${item.code === 'UK' ? 'gb' : item.code.toLowerCase()}.svg`} alt={`${item.name} flag`} width={24} height={18} loading="lazy" />
                      <span className="gcon-destination-copy"><strong>{item.name}</strong><small>{item.airport} · {item.note}</small></span>
                      <span className="gcon-check"><Check size={13} /></span>
                    </button>
                  ))}
                </div>
              </section>

              <section className="gcon-select-group">
                <label className="gcon-select-label"><span className="gcon-label-icon"><GraduationCap size={24} /></span><span className="gcon-label-copy"><strong>Current Status</strong><small>What is your current academic or work status?</small></span></label>
                <div className="gcon-pill-grid gcon-status-grid">
                  {statuses.map((item) => (
                    <button type="button" key={item.value} aria-pressed={status === item.value} className={`gcon-pill ${status === item.value ? 'selected' : ''}`} onClick={() => setStatus(item.value)}>
                      <item.Icon size={18} aria-hidden="true" />
                      {item.label}
                    </button>
                  ))}
                </div>
              </section>

              <section className="gcon-select-group">
                <label className="gcon-select-label"><span className="gcon-label-icon"><CalendarDays size={23} /></span><span className="gcon-label-copy"><strong>Target Intake</strong><small>When do you plan to start your studies?</small></span></label>
                <div className="gcon-pill-grid">
                  {intakes.map((item) => (
                    <button type="button" key={item} aria-pressed={intake === item} className={`gcon-pill gcon-intake ${intake === item ? 'selected' : ''}`} onClick={() => setIntake(item)}>
                      <CalendarDays size={18} aria-hidden="true" />
                      {item}
                    </button>
                  ))}
                </div>
              </section>

              <button type="button" className="gcon-button gcon-button-amber" disabled={!destination || !status || !intake} onClick={() => { setError(''); setStep(2) }}>
                Continue to Boarding Pass <ArrowRight size={16} />
              </button>
            </section>
          )}

          {step === 2 && (
            <section className="gcon-step gcon-contact-step">
              <div className="gcon-contact-intro">
                <div className="gcon-user-icon"><CircleUserRound size={23} /></div>
                <h2>Your Details</h2>
                <p>Complete your registration for a chance to win the <b>₹50 lakh scholarship</b> and receive your boarding pass.</p>
              </div>
              {error && <ErrorNotice message={error} />}
              <form className="gcon-contact-card" onSubmit={handleSubmit(saveRegistration)} noValidate>
                <label className="gcon-field gcon-field-name">
                  <span className="gcon-field-icon" aria-hidden="true"><CircleUserRound size={22} /></span>
                  <span className="gcon-field-label">Full Name <b>*</b></span>
                  <input autoComplete="name" placeholder="e.g. Muhammed Rahul" {...register('full_name')} aria-invalid={Boolean(errors.full_name)} />
                  {errors.full_name && <small className="gcon-field-error">{errors.full_name.message}</small>}
                </label>
                <label className="gcon-field gcon-field-phone">
                  <span className="gcon-field-icon" aria-hidden="true"><img src={whatsappLogo} alt="" /></span>
                  <span className="gcon-field-label">WhatsApp Number <b>*</b></span>
                  <span className="gcon-phone-control"><i>+91</i><input type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} pattern="[0-9]{10}" placeholder="10-digit mobile number" {...register('whatsapp_number')} aria-invalid={Boolean(errors.whatsapp_number)} /></span>
                  <small className="gcon-help">We’ll send your Scholarship Pass copy directly to this WhatsApp.</small>
                  {errors.whatsapp_number && <small className="gcon-field-error">{errors.whatsapp_number.message}</small>}
                </label>
                <button type="submit" className="gcon-button gcon-button-amber" disabled={isSubmitting || !destination || !status || !intake}>
                  {isSubmitting ? <><LoaderCircle className="animate-spin" size={16} /> Saving registration…</> : <>Unlock Mystery Perk &amp; Boarding Pass <ArrowRight size={16} /></>}
                </button>
              </form>
            </section>
          )}

          {step === 3 && (
            <section className="gcon-step gcon-scratch-step">
              <div className="gcon-scratch-heading">
                <span className="gcon-perk-badge">GCON Mystery Perk Unlocked</span>
                <h2>Scratch &amp; Reveal Your Reward!</h2>
                <p>Scratch the card to reveal your coupon.</p>
              </div>
              <div className={`gcon-scratch-card ${isScholarshipPrize ? 'gcon-scratch-card-grand-prize' : ''}`}>
                <div className={`gcon-prize-underlay ${isScholarshipPrize ? 'gcon-prize-underlay-grand-prize' : ''}`}>
                  <span className={`gcon-gift-icon ${isScholarshipPrize ? 'gcon-gift-icon-grand-prize' : ''}`}>
                    {isScholarshipPrize ? '🏆' : '🎁'}
                  </span>
                  {isScholarshipPrize && <span className="gcon-grand-prize-badge">GRAND PRIZE</span>}
                  <small>CONGRATULATIONS!</small>
                  <strong>{selectedPrize}</strong>
                  <p>Your GCON reward has been unlocked.</p>
                </div>
                <canvas
                  ref={scratchCanvas}
                  className={`gcon-scratch-canvas ${scratchUnlocked ? 'is-revealed' : ''}`}
                  aria-label="Scratch the foil to reveal your reward"
                  onPointerDown={(event) => {
                    if (scratchUnlocked) return
                    isScratching.current = true
                    event.currentTarget.setPointerCapture(event.pointerId)
                    scratch(event)
                  }}
                  onPointerMove={scratch}
                  onPointerUp={() => { isScratching.current = false }}
                  onPointerCancel={() => { isScratching.current = false }}
                />
              </div>
              <div className="gcon-scratch-status">Scratched: <strong>{scratchPercent}%</strong></div>
              <button type="button" className="gcon-reveal-link" onClick={revealScratch}>Having trouble? Tap to reveal instantly</button>
              <button type="button" className="gcon-button gcon-button-green" disabled={!scratchUnlocked} onClick={() => setStep(4)}>
                Claim My Global Boarding Pass <ArrowRight size={16} />
              </button>
            </section>
          )}

          {step === 4 && destination && (
            <>
              <section className="gcon-step gcon-pass-step">
                <div className="gcon-pass-heading">
                  <span><CheckCircle2 size={15} /> SCHOLARSHIP BOARDING PASS ISSUED</span>
                  <h2>You’re All Set for GCON!</h2>
                  <p>Save your digital pass below to keep your GCON details handy.</p>
                </div>
                {error && <ErrorNotice message={error} />}
                <BoardingPass
                  passRef={(element) => { boardingPassRef.current = element }}
                  destination={destination}
                  intake={intake}
                  status={status}
                  passId={passId}
                  prize={selectedPrize}
                  passengerName={passengerName}
                />
                <div className="gcon-pass-actions">
                  <button type="button" className="gcon-button gcon-button-download" onClick={() => void downloadPass()}>
                    <DownloadIcon /><span className="gcon-download-copy"><strong>Download Boarding Pass</strong><small>(Save to Photos)</small></span>
                  </button>
                </div>
                <aside className="gcon-connect-card" aria-label="Connect with G-TEC Global Campus">
                  <div className="gcon-instagram-heading">
                    <img src={instagramLogo} alt="" aria-hidden="true" />
                    <strong>Instagram</strong>
                  </div>
                  <div className="gcon-instagram-qr">
                    <img src={instagramQr} alt="Instagram QR code for @GTEC_GLOBAL_CAMPUS" />
                  </div>
                  <div className="gcon-connect-details">
                    <strong>@GTEC_GLOBAL_CAMPUS</strong>
                    <span>Scan the QR code to follow us</span>
                    <a href="tel:+917902233944"><Phone size={16} aria-hidden="true" /> +91 7902233944</a>
                    <a href="https://gtecglobalcampus.com/" target="_blank" rel="noreferrer"><Globe size={16} aria-hidden="true" /> gtecglobalcampus.com</a>
                  </div>
                </aside>
              </section>
              <button type="button" className="gcon-other-form-link" onClick={() => resetFlow(false)}>
                <ClipboardList size={17} aria-hidden="true" />
                Fill another form
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </>
          )}
        </main>

        <footer className="gcon-footer">
          <span>G-TEC Global Campus | GCON 2026</span>
        </footer>

      </div>
    </div>
  )
}

function BoardingPass({
  passRef,
  destination,
  intake,
  status,
  passId,
  prize,
  passengerName,
}: {
  passRef: (element: HTMLElement | null) => void
  destination: Destination
  intake: string
  status: string
  passId: string
  prize: string
  passengerName: string
}) {
  return (
    <article ref={passRef} className="gcon-boarding-pass">
      <div className="gcon-pass-top">
        <Brand compact />
        <b>PRIORITY BOARDING</b>
      </div>
      <div className="gcon-pass-route">
        <div><small>ORIGIN</small><strong>CCJ</strong><span>Kozhikode (GCON)</span></div>
        <div className="gcon-route-center"><small>DIRECT FLIGHT</small><div><i /><ArrowRight size={22} aria-hidden="true" /><i /></div><span>INTAKE: {intake.toUpperCase()}</span></div>
        <div className="gcon-destination-end"><small>DESTINATION</small><strong>{destination.airport}</strong><span>{destination.name}</span></div>
      </div>
      <div className="gcon-pass-details">
        <div><UserRound className="gcon-pass-detail-icon" size={20} /><span><small>PASSENGER NAME</small><strong>{passengerName.toUpperCase()}</strong></span></div>
        <div><IdCard className="gcon-pass-detail-icon" size={20} /><span><small>PASS ID</small><strong className="gcon-pass-id">{passId}</strong></span></div>
        <div><GraduationCap className="gcon-pass-detail-icon" size={21} /><span><small>QUALIFICATION</small><strong>{status}</strong></span></div>
        <div><CalendarDays className="gcon-pass-detail-icon" size={20} /><span><small>EVENT</small><strong className="gcon-scholarship">GCON 2026</strong></span></div>
      </div>
      <div className="gcon-perk-box"><span>🎟️</span><div><small>UNLOCKED REWARD</small><strong>{prize}</strong></div></div>
      <div className="gcon-barcode" aria-hidden="true" />
      <p className="gcon-pass-footer">G-TEC GLOBAL CAMPUS · DEC 14 KOZHIKODE</p>
    </article>
  )
}

function DownloadIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4-4 4m0 0-4-4m4 4V4" /></svg>
}

