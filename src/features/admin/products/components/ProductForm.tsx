import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, Trash2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { Controller, FormProvider, get, useFieldArray, useForm } from 'react-hook-form'
import { useBlocker } from 'react-router'
import { availabilityLabels, categoryLabels } from '@/features/catalog/catalog.constants'
import { productIcons } from '@/features/catalog/components/product-icons'
import { AVAILABILITY, PRODUCT_CATEGORIES, PRODUCT_ICONS } from '@/features/catalog/types/catalog.types'
import { ConfirmDialog } from '@/shared/components/ConfirmDialog'
import { Button } from '@/shared/components/ui/button'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/shared/components/ui/field'
import { Input } from '@/shared/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { Textarea } from '@/shared/components/ui/textarea'
import { getErrorMessage, getFieldErrors } from '@/shared/lib/api-client'
import { productStatusLabels } from '../products.constants'
import { type ProductFormInput, type ProductFormOutput, productInputSchema } from '../schemas/product-admin.schema'
import { PRODUCT_STATUSES, type ProductInput } from '../types/product-admin.types'
import { FormSection, NumberField, TextField } from './ProductFormFields'

interface ProductFormProps {
  defaultValues: ProductFormInput
  submitLabel: string
  isSaving: boolean
  onSubmit: (input: ProductInput, helpers: { onFieldErrors: (error: unknown) => void; markSaved: () => void }) => void
}

const iconLabel = (key: string) => key[0]!.toUpperCase() + key.slice(1).replace(/-/g, ' ')

function SelectField<T extends string>({
  label,
  id,
  value,
  onChange,
  options,
  error,
}: {
  label: string
  id: string
  value: T
  onChange: (v: T) => void
  options: readonly { value: T; label: ReactNode }[]
  error?: { message?: string }
}) {
  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Select value={value} onValueChange={(v) => onChange(v as T)}>
        <SelectTrigger id={id} className="w-full" aria-invalid={!!error}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <FieldError errors={[error]} />
    </Field>
  )
}

/** A string[] edited as one item per line. Blank lines are dropped on blur. */
function LinesField({ name, label, description, rows = 3 }: { name: 'highlights' | 'inTheBox'; label: string; description: string; rows?: number }) {
  return (
    <Controller
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={name}>{label}</FieldLabel>
          <Textarea
            id={name}
            rows={rows}
            value={(field.value as string[]).join('\n')}
            onChange={(e) => field.onChange(e.target.value.split('\n').map((l) => l.trimStart()).filter((l, i, all) => l || i === all.length - 1))}
            onBlur={() => {
              field.onChange((field.value as string[]).map((l) => l.trim()).filter(Boolean))
              field.onBlur()
            }}
            aria-invalid={fieldState.invalid}
          />
          <FieldDescription>{description}</FieldDescription>
          <FieldError errors={[fieldState.error, ...(Array.isArray(fieldState.error) ? fieldState.error : [])]} />
        </Field>
      )}
    />
  )
}

export function ProductForm({ defaultValues, submitLabel, isSaving, onSubmit }: ProductFormProps) {
  const form = useForm<ProductFormInput, unknown, ProductFormOutput>({
    resolver: zodResolver(productInputSchema),
    defaultValues,
  })
  const {
    control,
    register,
    handleSubmit,
    setError,
    reset,
    getValues,
    formState: { errors, isDirty, isSubmitSuccessful },
  } = form
  const specs = useFieldArray({ control, name: 'specs' })

  // Warn before leaving with unsaved edits.
  const blocker = useBlocker(({ currentLocation, nextLocation }) => isDirty && !isSubmitSuccessful && currentLocation.pathname !== nextLocation.pathname)

  const submit = handleSubmit((values) =>
    onSubmit(values as ProductInput, {
      onFieldErrors: (error) => {
        const fieldErrors = getFieldErrors(error)
        if (!fieldErrors) return setError('root', { message: getErrorMessage(error) })
        Object.entries(fieldErrors).forEach(([path, message]) => setError(path as never, { message }))
        setError('root', { message: 'The server rejected some fields. Check the highlighted inputs.' })
      },
      markSaved: () => reset(getValues()),
    }),
  )

  return (
    <FormProvider {...form}>
      <form onSubmit={submit} noValidate className="space-y-8">
        <FormSection title="Basics" description="How the product appears in the store.">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField name="name" label="Product name" placeholder="WallBox 7.4 kW Smart Charger" className="sm:col-span-2" />
            <TextField name="sku" label="SKU" placeholder="VD-CHG-130" className="uppercase placeholder:normal-case" description="Unique across all products." />
            <TextField name="brand" label="Brand" />
            <Controller
              control={control}
              name="category"
              render={({ field, fieldState }) => (
                <SelectField
                  label="Category"
                  id="category"
                  value={field.value}
                  onChange={field.onChange}
                  error={fieldState.error}
                  options={PRODUCT_CATEGORIES.map((c) => ({ value: c, label: categoryLabels[c] }))}
                />
              )}
            />
            <Controller
              control={control}
              name="icon"
              render={({ field, fieldState }) => (
                <SelectField
                  label="Illustration"
                  id="icon"
                  value={field.value}
                  onChange={field.onChange}
                  error={fieldState.error}
                  options={PRODUCT_ICONS.map((key) => {
                    const Icon = productIcons[key]
                    return {
                      value: key,
                      label: (
                        <span className="flex items-center gap-2">
                          <Icon className="size-4" aria-hidden /> {iconLabel(key)}
                        </span>
                      ),
                    }
                  })}
                />
              )}
            />
            <Controller
              control={control}
              name="status"
              render={({ field, fieldState }) => (
                <SelectField
                  label="Status"
                  id="status"
                  value={field.value}
                  onChange={field.onChange}
                  error={fieldState.error}
                  options={PRODUCT_STATUSES.map((s) => ({ value: s, label: productStatusLabels[s] }))}
                />
              )}
            />
            <TextField
              name="imageUrl"
              label="Image URL"
              inputMode="url"
              placeholder="/images/products/my-product.jpg"
              description="Optional. Without a photo the illustration is shown."
            />
            <TextField name="compatibility" label="Fits" placeholder="Cars with a Type 2 port" description="Shown on cards and the product page." />
            <TextField name="shortDescription" label="Short description" description="One sentence for product cards." className="sm:col-span-2" />
            <Field data-invalid={!!errors.description} className="sm:col-span-2">
              <FieldLabel htmlFor="description">Description</FieldLabel>
              <Textarea id="description" rows={4} aria-invalid={!!errors.description} {...register('description')} />
              <FieldError errors={[errors.description]} />
            </Field>
          </div>
        </FormSection>

        <FormSection title="Price & stock" description="Prices are before GST.">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <NumberField name="price" label="Price" unit="₹" min={0} step={1} />
            <NumberField
              name="compareAtPrice"
              label="Original price"
              unit="₹, optional"
              min={0}
              step={1}
              description="Set above the price to show the product as on offer, with a % off badge."
            />
            <NumberField name="warrantyMonths" label="Warranty" unit="months" min={0} step={1} description="0 for consumables." />
            <NumberField name="stock" label="Stock" unit="units" min={0} step={1} />
            <Controller
              control={control}
              name="availability"
              render={({ field, fieldState }) => (
                <SelectField
                  label="Availability"
                  id="availability"
                  value={field.value}
                  onChange={field.onChange}
                  error={fieldState.error}
                  options={AVAILABILITY.map((a) => ({ value: a, label: availabilityLabels[a] }))}
                />
              )}
            />
          </div>
          <p className="text-xs text-muted-foreground">“In stock” with 0 units is shown to shoppers as out of stock.</p>
        </FormSection>

        <FormSection title="Details" description="Highlights, box contents and specifications.">
          <div className="grid gap-4 md:grid-cols-2">
            <LinesField name="highlights" label="Highlights" description="One per line, up to 6." rows={4} />
            <LinesField name="inTheBox" label="In the box" description="One item per line, up to 10." rows={4} />
          </div>
          <fieldset className="space-y-2">
            <legend className="mb-2 text-sm font-medium">Specifications</legend>
            <ul className="space-y-2">
              {specs.fields.map((field, index) => {
                const error = get(errors, `specs.${index}`) as { label?: { message?: string }; value?: { message?: string } } | undefined
                return (
                  <li key={field.id} className="flex flex-wrap items-start gap-2">
                    <Input {...register(`specs.${index}.label`)} placeholder="e.g. Output" aria-label={`Spec ${index + 1} name`} aria-invalid={!!error?.label} className="w-40" />
                    <Input {...register(`specs.${index}.value`)} placeholder="e.g. 7.4 kW" aria-label={`Spec ${index + 1} value`} aria-invalid={!!error?.value} className="min-w-40 flex-1" />
                    <Button type="button" variant="ghost" size="icon" aria-label={`Remove spec ${index + 1}`} onClick={() => specs.remove(index)}>
                      <Trash2 />
                    </Button>
                    {(error?.label || error?.value) && <FieldError className="w-full" errors={[error.label, error.value]} />}
                  </li>
                )
              })}
            </ul>
            <FieldError errors={[errors.specs?.root ?? (errors.specs as { message?: string } | undefined)]} />
            <Button type="button" variant="outline" size="sm" disabled={specs.fields.length >= 12} onClick={() => specs.append({ label: '', value: '' })}>
              <Plus data-icon="inline-start" /> Add spec
            </Button>
          </fieldset>
        </FormSection>

        <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center justify-end gap-3 border-t bg-background/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
          {errors.root && (
            <p role="alert" className="mr-auto text-sm text-destructive">
              {errors.root.message}
            </p>
          )}
          {Object.keys(errors).length > 0 && !errors.root && (
            <p role="alert" className="mr-auto text-sm text-destructive">
              Fix the highlighted fields to save.
            </p>
          )}
          <Button type="submit" disabled={isSaving}>
            {isSaving ? 'Saving…' : submitLabel}
          </Button>
        </div>
      </form>

      <ConfirmDialog
        open={blocker.state === 'blocked'}
        onOpenChange={(open) => !open && blocker.state === 'blocked' && blocker.reset()}
        title="Discard unsaved changes?"
        description="You have edits that haven’t been saved."
        confirmLabel="Discard changes"
        cancelLabel="Keep editing"
        destructive
        onConfirm={() => blocker.state === 'blocked' && blocker.proceed()}
      />
    </FormProvider>
  )
}
