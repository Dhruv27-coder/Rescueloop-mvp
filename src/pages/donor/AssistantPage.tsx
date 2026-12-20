import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Sparkles, WandSparkles } from 'lucide-react'
import type { DonationCategory, DonationUnit } from '../../types'
import { ASSISTANT_EXAMPLES, parseDonationText } from '../../lib/donationAssistant'
import type { AssistantResult } from '../../lib/donationAssistant'
import { CATEGORIES, UNITS } from '../../lib/donationMeta'
import { PageHeader } from '../../components/ui/PageHeader'
import { DemoBanner } from '../../components/ui/DemoBanner'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { Field, Input, Select, Textarea } from '../../components/ui/FormControls'

interface EditableFields {
  foodName: string
  quantity: string
  unit: DonationUnit
  category: DonationCategory
  description: string
}

export default function AssistantPage() {
  const navigate = useNavigate()
  const [text, setText] = useState('')
  const [result, setResult] = useState<AssistantResult | null>(null)
  const [fields, setFields] = useState<EditableFields | null>(null)
  const [error, setError] = useState<string | null>(null)

  const runExtract = (value: string) => {
    if (!value.trim()) {
      setError('Type a short description of the surplus food first.')
      return
    }
    const parsed = parseDonationText(value)
    setResult(parsed)
    setFields({
      foodName: parsed.foodName,
      quantity: parsed.quantity,
      unit: parsed.unit,
      category: parsed.category,
      description: parsed.description,
    })
    setError(null)
  }

  const handleExample = (example: string) => {
    setText(example)
    runExtract(example)
  }

  const updateField = (key: keyof EditableFields, value: string) => {
    setFields((previous) => (previous ? ({ ...previous, [key]: value } as EditableFields) : previous))
  }

  const handleClear = () => {
    setText('')
    setResult(null)
    setFields(null)
    setError(null)
  }

  const handleUse = () => {
    if (!fields) return
    if (fields.foodName.trim().length < 2) {
      setError('Add a food name before you continue.')
      return
    }
    if (!(Number(fields.quantity) > 0)) {
      setError('Add a quantity greater than 0 before you continue.')
      return
    }
    setError(null)
    navigate('/donor/new', {
      state: {
        prefill: {
          foodName: fields.foodName.trim(),
          category: fields.category,
          quantity: fields.quantity,
          unit: fields.unit,
          description: fields.description.trim(),
        },
      },
    })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={<Badge tone="amber">Local rule-based parser — not generative AI</Badge>}
        title="Donation Assistant"
        description="Describe your surplus food in plain words. The assistant extracts structured details that you can review and edit before creating a donation."
      />

      <DemoBanner>
        <span className="font-semibold">Rule-based helper.</span> A local, rule-based parser runs in your browser to
        read the sentence. It is not generative AI, no AI service is connected, and nothing is sent anywhere.
      </DemoBanner>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Input */}
        <Card className="p-5 sm:p-6">
          <label htmlFor="assistant-input" className="text-base font-bold text-forest-950">
            Describe your surplus food
          </label>
          <p className="mt-0.5 text-[13px] text-ink-muted">
            Include the quantity, unit and food name in one sentence.
          </p>

          <Textarea
            id="assistant-input"
            className="mt-4 min-h-[140px]"
            placeholder="Example: We have 100 plates of vegetable pulao remaining after our college event."
            value={text}
            onChange={(event) => {
              setText(event.target.value)
              setError(null)
            }}
          />

          {error && <p className="mt-2 text-xs text-red-600">{error}</p>}

          <Button className="mt-4 w-full sm:w-auto" icon={Sparkles} onClick={() => runExtract(text)}>
            Extract donation details
          </Button>

          <div className="mt-6 border-t border-forest-900/[0.07] pt-5">
            <p className="text-[13px] font-medium text-ink">Try an example</p>
            <div className="mt-2.5 flex flex-col gap-2">
              {ASSISTANT_EXAMPLES.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => handleExample(example)}
                  className="rounded-xl border border-forest-900/10 bg-cream/50 px-3.5 py-2.5 text-left text-[13px] leading-relaxed text-ink-soft transition hover:border-emerald-500/40 hover:bg-forest-50/60 hover:text-forest-900"
                >
                  “{example}”
                </button>
              ))}
            </div>
          </div>

          <p className="mt-5 text-xs leading-relaxed text-ink-muted">
            How the local parser works: it looks for a number and unit (for example “100 plates”), a food keyword for
            the category, and the phrase after “of” for the food name.
          </p>
        </Card>

        {/* Output */}
        <Card className="p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-forest-950">Extracted details</h2>
              <p className="mt-0.5 text-[13px] text-ink-muted">Review and edit each field before you continue.</p>
            </div>
            {result && <Badge tone="forest">Editable</Badge>}
          </div>

          {!result || !fields ? (
            <EmptyState
              className="mt-5 border-forest-900/10 bg-cream/40"
              icon={WandSparkles}
              title="Nothing extracted yet"
              description="Enter a sentence on the left, or pick an example, and select Extract donation details."
            />
          ) : (
            <div className="mt-5 space-y-4">
              <Field label="Food name" htmlFor="assistant-food-name" required>
                <Input
                  id="assistant-food-name"
                  value={fields.foodName}
                  placeholder="e.g. Vegetable Pulao"
                  onChange={(event) => updateField('foodName', event.target.value)}
                />
              </Field>

              <div className="grid grid-cols-[1fr_130px] gap-3">
                <Field label="Quantity" htmlFor="assistant-quantity" required>
                  <Input
                    id="assistant-quantity"
                    type="number"
                    min="0"
                    step="any"
                    inputMode="decimal"
                    value={fields.quantity}
                    placeholder="e.g. 100"
                    onChange={(event) => updateField('quantity', event.target.value)}
                  />
                </Field>
                <Field label="Unit" htmlFor="assistant-unit" required>
                  <Select
                    id="assistant-unit"
                    value={fields.unit}
                    onChange={(event) => updateField('unit', event.target.value)}
                  >
                    {UNITS.map((unit) => (
                      <option key={unit} value={unit}>
                        {unit}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>

              <Field label="Category" htmlFor="assistant-category" required>
                <Select
                  id="assistant-category"
                  value={fields.category}
                  onChange={(event) => updateField('category', event.target.value)}
                >
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </Select>
              </Field>

              <Field label="Description" htmlFor="assistant-description" required>
                <Textarea
                  id="assistant-description"
                  value={fields.description}
                  onChange={(event) => updateField('description', event.target.value)}
                />
              </Field>

              {result.notes.length > 0 && (
                <div className="rounded-xl border border-amber-200/70 bg-amber-50/70 px-3.5 py-3 text-[13px] text-amber-900">
                  <p className="font-semibold">Check these fields</p>
                  <ul className="mt-1 list-disc space-y-0.5 pl-4">
                    {result.notes.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex flex-col gap-2.5 border-t border-forest-900/[0.07] pt-4 sm:flex-row sm:items-center sm:justify-between">
                <Button variant="ghost" onClick={handleClear}>
                  Clear
                </Button>
                <Button iconRight={ArrowRight} onClick={handleUse}>
                  Use in donation form
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
