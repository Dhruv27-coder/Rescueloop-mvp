import { useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { CircleCheck, ImagePlus, Trash } from 'lucide-react'
import type { DonationCategory, DonationUnit } from '../../types'
import { useAuth } from '../../context/AuthContext'
import { createDonationWithContact } from '../../lib/donationApi'
import { CATEGORIES, UNITS } from '../../lib/donationMeta'
import { toDateTimeLocalValue } from '../../lib/format'
import { resizeImageFile } from '../../lib/image'
import { PageHeader } from '../../components/ui/PageHeader'
import { DemoBanner } from '../../components/ui/DemoBanner'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Field, Input, Select, Textarea } from '../../components/ui/FormControls'

const HOUR = 60 * 60 * 1000
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_PATTERN = /^[+\d][\d\s-]{7,}$/
const MAX_QUANTITY = 1_000_000
const INITIAL_DEADLINE = toDateTimeLocalValue(new Date(Date.now() + 6 * HOUR))
const MIN_DEADLINE = toDateTimeLocalValue(new Date())

interface FormState {
  foodName: string
  category: DonationCategory
  quantity: string
  unit: DonationUnit
  description: string
  pickupLocation: string
  pickupDeadline: string
  contactName: string
  contactPhone: string
  contactEmail: string
}

interface Prefill {
  foodName?: string
  category?: DonationCategory
  quantity?: string
  unit?: DonationUnit
  description?: string
}

type FormErrors = Partial<Record<keyof FormState, string>>

export default function CreateDonationPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const prefill = (location.state as { prefill?: Prefill } | null)?.prefill

  const [form, setForm] = useState<FormState>({
    foodName: prefill?.foodName ?? '',
    category: prefill?.category ?? 'Cooked Meal',
    quantity: prefill?.quantity ?? '',
    unit: prefill?.unit ?? 'plates',
    description: prefill?.description ?? '',
    pickupLocation: '',
    pickupDeadline: INITIAL_DEADLINE,
    contactName: user?.name ?? '',
    contactPhone: '',
    contactEmail: user?.email ?? '',
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [image, setImage] = useState<string | undefined>(undefined)
  const [imageError, setImageError] = useState<string | undefined>(undefined)

  if (!user) return null

  const update = (key: keyof FormState, value: string) => {
    setForm((previous) => ({ ...previous, [key]: value }) as FormState)
    setErrors((previous) => ({ ...previous, [key]: undefined }))
    setFormError(null)
  }

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return
    if (file.size > 8 * 1024 * 1024) {
      setImageError('The image is larger than 8 MB. Choose a smaller file.')
      input.value = ''
      return
    }
    try {
      const dataUrl = await resizeImageFile(file)
      setImage(dataUrl)
      setImageError(undefined)
    } catch (error) {
      setImageError(error instanceof Error ? error.message : 'Could not load the image.')
    } finally {
      input.value = ''
    }
  }

  const validate = (): FormErrors => {
    const next: FormErrors = {}
    if (form.foodName.trim().length < 2) next.foodName = 'Enter the food name.'
    const quantity = Number(form.quantity)
    if (!form.quantity.trim() || !Number.isFinite(quantity) || quantity <= 0) {
      next.quantity = 'Enter a quantity greater than 0.'
    } else if (quantity > MAX_QUANTITY) {
      next.quantity = 'Enter a quantity up to 10,00,000.'
    }
    if (form.description.trim().length < 10) next.description = 'Add a short description (at least 10 characters).'
    if (form.pickupLocation.trim().length < 4) next.pickupLocation = 'Enter the full pickup address.'
    if (!form.pickupDeadline) {
      next.pickupDeadline = 'Choose a pickup deadline.'
    } else if (new Date(form.pickupDeadline).getTime() <= Date.now()) {
      next.pickupDeadline = 'The pickup deadline must be in the future.'
    }
    if (form.contactName.trim().length < 2) next.contactName = 'Enter a contact person.'
    if (!PHONE_PATTERN.test(form.contactPhone.trim())) {
      next.contactPhone = 'Enter a valid phone number (at least 8 digits).'
    }
    if (!EMAIL_PATTERN.test(form.contactEmail.trim())) next.contactEmail = 'Enter a valid email address.'
    return next
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return
    const nextErrors = validate()
    setErrors(nextErrors)
    setFormError(null)
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      await createDonationWithContact(
        {
          foodName: form.foodName.trim(),
          category: form.category,
          quantity: Number(form.quantity),
          unit: form.unit,
          description: form.description.trim(),
          pickupLocation: form.pickupLocation.trim(),
          pickupDeadline: new Date(form.pickupDeadline).toISOString(),
          contactName: form.contactName.trim(),
          contactPhone: form.contactPhone.trim(),
          contactEmail: form.contactEmail.trim(),
        },
        user.id,
      )
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Could not publish the donation. Try again.')
      setSubmitting(false)
      return
    }

    navigate('/donor', { state: { created: form.foodName.trim() } })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Create a donation"
        description="Share details about your surplus food so nearby NGOs can claim and collect it in time."
      />

      {prefill && (
        <DemoBanner tone="forest">
          <span className="font-semibold">Prefilled from the donation assistant.</span> Review and edit the details
          before you publish.
        </DemoBanner>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card className="p-5 sm:p-6">
          <form onSubmit={handleSubmit} className="space-y-7" noValidate>
            {/* Food details */}
            <div className="space-y-4">
              <div>
                <h2 className="text-base font-bold text-forest-950">Food details</h2>
                <p className="mt-0.5 text-[13px] text-ink-muted">What is the surplus food?</p>
              </div>

              <Field label="Food name" htmlFor="foodName" error={errors.foodName} required>
                <Input
                  id="foodName"
                  placeholder="e.g. Vegetable Pulao"
                  value={form.foodName}
                  onChange={(event) => update('foodName', event.target.value)}
                  invalid={Boolean(errors.foodName)}
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Food category" htmlFor="category" required>
                  <Select
                    id="category"
                    value={form.category}
                    onChange={(event) => update('category', event.target.value)}
                  >
                    {CATEGORIES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </Select>
                </Field>

                <div className="grid grid-cols-[1fr_120px] gap-3">
                  <Field label="Quantity" htmlFor="quantity" error={errors.quantity} required>
                    <Input
                      id="quantity"
                      type="number"
                      min="0"
                      step="any"
                      inputMode="decimal"
                      placeholder="e.g. 100"
                      value={form.quantity}
                      onChange={(event) => update('quantity', event.target.value)}
                      invalid={Boolean(errors.quantity)}
                    />
                  </Field>
                  <Field label="Unit" htmlFor="unit" required>
                    <Select id="unit" value={form.unit} onChange={(event) => update('unit', event.target.value)}>
                      {UNITS.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </Select>
                  </Field>
                </div>
              </div>

              <Field
                label="Food description"
                htmlFor="description"
                error={errors.description}
                hint="Mention how the food was stored, how it is packed, and anything an NGO should know."
                required
              >
                <Textarea
                  id="description"
                  placeholder="e.g. Fresh vegetable pulao prepared for a college event. Stored in covered food-grade trays and never served."
                  value={form.description}
                  onChange={(event) => update('description', event.target.value)}
                  invalid={Boolean(errors.description)}
                />
              </Field>

              <div>
                <p className="mb-1.5 text-[13px] font-medium text-ink">Food image (optional)</p>
                {image ? (
                  <div className="relative overflow-hidden rounded-2xl border border-forest-900/10">
                    <img src={image} alt="Food preview" className="h-44 w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setImage(undefined)}
                      className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-lg bg-white/95 px-2.5 py-1.5 text-xs font-medium text-ink shadow-sm transition hover:bg-white"
                    >
                      <Trash className="h-3.5 w-3.5" aria-hidden="true" />
                      Remove
                    </button>
                  </div>
                ) : (
                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-forest-900/20 bg-cream/50 px-4 py-7 text-center transition hover:border-emerald-500/50 hover:bg-forest-50/50">
                    <ImagePlus className="h-6 w-6 text-forest-600" aria-hidden="true" />
                    <span className="mt-2 text-sm font-medium text-forest-900">Upload a food photo</span>
                    <span className="mt-0.5 text-xs text-ink-muted">
                      JPG or PNG up to 8 MB. Preview only — images are not saved yet.
                    </span>
                    <input type="file" accept="image/*" className="sr-only" onChange={handleFile} />
                  </label>
                )}
                {imageError && <p className="mt-1.5 text-xs text-red-600">{imageError}</p>}
              </div>
            </div>

            {/* Pickup details */}
            <div className="space-y-4 border-t border-forest-900/[0.07] pt-6">
              <div>
                <h2 className="text-base font-bold text-forest-950">Pickup details</h2>
                <p className="mt-0.5 text-[13px] text-ink-muted">Where and when can an NGO collect the food?</p>
              </div>

              <Field label="Pickup location" htmlFor="pickupLocation" error={errors.pickupLocation} required>
                <Input
                  id="pickupLocation"
                  placeholder="e.g. Spice Route Restaurant, 14 MG Road, Pune"
                  value={form.pickupLocation}
                  onChange={(event) => update('pickupLocation', event.target.value)}
                  invalid={Boolean(errors.pickupLocation)}
                />
              </Field>

              <Field
                label="Pickup deadline"
                htmlFor="pickupDeadline"
                error={errors.pickupDeadline}
                hint="The latest time an NGO can collect the food."
                required
              >
                <Input
                  id="pickupDeadline"
                  type="datetime-local"
                  min={MIN_DEADLINE}
                  value={form.pickupDeadline}
                  onChange={(event) => update('pickupDeadline', event.target.value)}
                  invalid={Boolean(errors.pickupDeadline)}
                />
              </Field>
            </div>

            {/* Contact information */}
            <div className="space-y-4 border-t border-forest-900/[0.07] pt-6">
              <div>
                <h2 className="text-base font-bold text-forest-950">Contact information</h2>
                <p className="mt-0.5 text-[13px] text-ink-muted">How can the NGO reach you for pickup?</p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Contact name" htmlFor="contactName" error={errors.contactName} required>
                  <Input
                    id="contactName"
                    placeholder="e.g. Aarav Mehta"
                    value={form.contactName}
                    onChange={(event) => update('contactName', event.target.value)}
                    invalid={Boolean(errors.contactName)}
                  />
                </Field>
                <Field label="Contact phone" htmlFor="contactPhone" error={errors.contactPhone} required>
                  <Input
                    id="contactPhone"
                    type="tel"
                    placeholder="e.g. +91 98200 11223"
                    value={form.contactPhone}
                    onChange={(event) => update('contactPhone', event.target.value)}
                    invalid={Boolean(errors.contactPhone)}
                  />
                </Field>
              </div>

              <Field label="Contact email" htmlFor="contactEmail" error={errors.contactEmail} required>
                <Input
                  id="contactEmail"
                  type="email"
                  placeholder="e.g. kitchen@restaurant.com"
                  value={form.contactEmail}
                  onChange={(event) => update('contactEmail', event.target.value)}
                  invalid={Boolean(errors.contactEmail)}
                />
              </Field>
            </div>

            {formError && (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] leading-relaxed text-red-700"
              >
                {formError}
              </p>
            )}

            <div className="flex flex-col-reverse gap-3 border-t border-forest-900/[0.07] pt-6 sm:flex-row sm:items-center sm:justify-end">
              <Button variant="ghost" onClick={() => navigate('/donor')}>
                Cancel
              </Button>
              <Button type="submit" size="lg" disabled={submitting}>
                {submitting ? 'Publishing…' : 'Publish donation'}
              </Button>
            </div>
          </form>
        </Card>

        <aside className="space-y-5">
          <Card className="p-5">
            <h3 className="text-sm font-bold text-forest-950">Tips for a good listing</h3>
            <ul className="mt-3 space-y-3">
              {[
                'Be clear about quantity and unit, for example 100 plates or 15 kg.',
                'Set a realistic pickup deadline. NGOs need time to reach you.',
                'Add a phone number that someone will answer during the pickup window.',
                'Describe storage and packaging, for example sealed containers or cold storage.',
              ].map((tip) => (
                <li key={tip} className="flex items-start gap-2.5 text-[13px] leading-relaxed text-ink-soft">
                  <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                  {tip}
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-5">
            <h3 className="text-sm font-bold text-forest-950">What happens next</h3>
            <ol className="mt-3 space-y-3">
              {[
                'Your donation is saved to your account as Available.',
                'An NGO claims it. You can see who claimed it on your dashboard.',
                'After pickup, the NGO marks it as collected and it moves to your history.',
              ].map((step, index) => (
                <li key={step} className="flex items-start gap-2.5 text-[13px] leading-relaxed text-ink-soft">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-forest-900 text-[11px] font-bold text-lime-bright">
                    {index + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </Card>

          <DemoBanner tone="forest">
            <span className="font-semibold">Saved to your account.</span> Your donation and contact details are stored
            securely. Contact details are private and are visible only to you and the NGO that claims the donation.
          </DemoBanner>
        </aside>
      </div>
    </div>
  )
}
