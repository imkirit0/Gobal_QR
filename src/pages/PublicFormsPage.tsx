import { useEffect, useState } from 'react'
import { ArrowRight, ClipboardList, FileText } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { Brand } from '../components/Brand'
import { ErrorNotice, LoadingState } from '../components/Feedback'
import { errorMessage } from '../lib/error-message'
import { getPublicForms } from '../lib/registrations'
import type { RegistrationFormRow } from '../types/database'

export function PublicFormsPage() {
  const [searchParams] = useSearchParams()
  const [forms, setForms] = useState<RegistrationFormRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const excludedSlug = searchParams.get('exclude')
  const excludedEvent = searchParams.get('excludeEvent')
  const otherForms = forms.filter((form) => form.slug !== excludedSlug && form.event_identifier !== excludedEvent)
  const currentForm = forms.find((form) => form.slug === excludedSlug)
  const canRepeatCurrentForm = otherForms.length === 0 && Boolean(currentForm)
  const availableForms = otherForms.length > 0 ? otherForms : currentForm ? [currentForm] : []

  useEffect(() => {
    let active = true
    getPublicForms()
      .then((result) => {
        if (active) setForms(result)
      })
      .catch((cause: unknown) => {
        if (active) setError(errorMessage(cause, 'Unable to load public registration forms.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  if (loading) {
    return (
      <main className="public-forms-page">
        <section className="public-forms-panel">
          <Brand />
          <LoadingState label="Loading available forms…" />
        </section>
      </main>
    )
  }

  return (
    <main className="public-forms-page">
      <section className="public-forms-panel" aria-labelledby="public-forms-title">
        <Brand />
        <div className="public-forms-intro">
          <span><ClipboardList size={15} aria-hidden="true" /> REGISTRATION FORMS</span>
          <h1 id="public-forms-title">{canRepeatCurrentForm ? 'Fill out a form again' : 'Choose another form'}</h1>
          <p>Select an active registration form to continue.</p>
        </div>
        {error && <ErrorNotice message={error} />}
        {canRepeatCurrentForm && (
          <p className="public-forms-empty">There are no other active forms right now. You can start a new registration below.</p>
        )}
        {!error && availableForms.length === 0 && (
          <p className="public-forms-empty">There are no other active registration forms right now.</p>
        )}
        {availableForms.length > 0 && (
          <div className="public-forms-list">
            {availableForms.map((form) => (
              <Link className="public-form-option" key={form.id} to={`/register/${encodeURIComponent(form.slug)}`}>
                <span className="public-form-option-icon"><FileText size={20} aria-hidden="true" /></span>
                <span className="public-form-option-copy">
                  <strong>{form.title}</strong>
                  {form.description && <small>{form.description}</small>}
                  {form.centre_identifier && <small>{form.centre_identifier}</small>}
                </span>
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            ))}
          </div>
        )}
        <footer className="public-forms-footer">G-TEC Global Campus | Registration</footer>
      </section>
    </main>
  )
}
