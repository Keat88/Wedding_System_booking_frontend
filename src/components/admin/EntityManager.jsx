import { useState } from 'react'
import toast from 'react-hot-toast'
import { useTranslation } from 'react-i18next'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import {
  Button,
  ConfirmDialog,
  DataTable,
  ErrorState,
  Field,
  Input,
  LoadingState,
  Modal,
  Select,
  Textarea,
} from '../common/ui'
import { useFetch } from '../../hooks/useFetch'

const fieldLabelKeys = {
  reference: 'admin.common.reference',
  customerName: 'admin.common.customer',
  packageName: 'admin.common.package',
  venueName: 'admin.common.venue',
  date: 'admin.common.date',
  time: 'admin.common.time',
  email: 'admin.common.email',
  phone: 'admin.common.phone',
  location: 'admin.common.location',
  category: 'admin.common.category',
  capacity: 'admin.common.capacity',
  price: 'admin.common.priceLkr',
  image: 'admin.common.imageUrl',
  featured: 'admin.common.featuredOnHomepage',
  status: 'admin.common.status',
  value: 'admin.common.value',
}

const columnLabelKeys = {
  reference: 'admin.common.reference',
  customerName: 'admin.common.customer',
  packageName: 'admin.common.package',
  venueName: 'admin.common.venue',
  date: 'admin.common.date',
  time: 'admin.common.time',
  email: 'admin.common.email',
  phone: 'admin.common.phone',
  location: 'admin.common.location',
  category: 'admin.common.category',
  capacity: 'admin.common.capacity',
  price: 'admin.common.priceLkr',
  image: 'admin.common.image',
  featured: 'admin.common.featuredOnHomepage',
  status: 'admin.common.status',
  value: 'admin.common.value',
}

const fieldLabel = (t, field) => field.label || t(fieldLabelKeys[field.name] || 'validation.labels.field')

export default function EntityManager({
  title,
  description,
  service,
  columns,
  fields,
  defaultValues = {},
  searchPlaceholder,
  emptyTitle,
  pageSize = 10,
  extraActions,
}) {
  const { t } = useTranslation()
  const state = useFetch(() => service.list(), `entity-${title}`)
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(defaultValues)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(null)
  const [deletingBusy, setDeletingBusy] = useState(false)

  const openCreate = () => {
    setEditing(null)
    setForm({ ...defaultValues })
    setErrors({})
    setOpen(true)
  }

  const openEdit = (row) => {
    setEditing(row)
    setForm({ ...row })
    setErrors({})
    setOpen(true)
  }

  const save = async () => {
    const nextErrors = {}
    fields.forEach((field) => {
      if (field.required && (form[field.name] === undefined || form[field.name] === '' || form[field.name] === null)) {
        nextErrors[field.name] = t('messages.fieldRequired', { field: fieldLabel(t, field) })
      }
    })
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setSaving(true)
    try {
      const payload = { ...form }
      delete payload.id
      fields.forEach((field) => {
        if (field.type === 'checkbox') payload[field.name] = Boolean(payload[field.name])
        if (field.type === 'number' && payload[field.name] !== '' && payload[field.name] !== undefined) {
          payload[field.name] = Number(payload[field.name])
        }
        if (field.type === 'list' && typeof payload[field.name] === 'string') {
          payload[field.name] = payload[field.name].split(',').map((entry) => entry.trim()).filter(Boolean)
        }
      })
      if (editing) await service.update(editing.id, payload)
      else await service.create(payload)
      toast.success(t(editing ? 'messages.success.recordUpdated' : 'messages.success.recordCreated'))
      setOpen(false)
      state.refetch()
    } catch (error) {
      toast.error(error.message || t('messages.error.unableToSaveRecord'))
    } finally {
      setSaving(false)
    }
  }

  const remove = async () => {
    setDeletingBusy(true)
    try {
      await service.remove(deleting.id)
      toast.success(t('messages.success.recordDeleted'))
      setDeleting(null)
      state.refetch()
    } catch (error) {
      toast.error(error.message || t('messages.error.unableToDeleteRecord'))
    } finally {
      setDeletingBusy(false)
    }
  }

  if (state.loading) return <LoadingState label={t('admin.common.loading', { title: title.toLowerCase() })} />
  if (state.error) return <ErrorState error={state.error} onRetry={state.refetch} title={t('common.error.title')} />

  const entityTitle = String(title || '').replace(/Management|S$/g, '').trim()

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl">{title}</h2>
          {description && <p className="mt-1 text-sm text-muted">{description}</p>}
        </div>
        <Button onClick={openCreate} icon={Plus}>{t('admin.common.addNew')}</Button>
      </div>

      <DataTable
        columns={columns.map((column) => ({
          ...column,
          header: column.header || t(columnLabelKeys[column.key] || 'validation.labels.field'),
        }))}
        data={state.data || []}
        searchable
        searchPlaceholder={searchPlaceholder || t('admin.common.searchPlaceholder')}
        emptyTitle={emptyTitle || t('admin.common.emptyTitle')}
        pageSize={pageSize}
        actions={(row) => (
          <>
            {extraActions?.(row)}
            <Button variant="outline" size="sm" icon={Pencil} onClick={() => openEdit(row)}>{t('common.actions.edit')}</Button>
            <Button variant="outline" size="sm" icon={Trash2} onClick={() => setDeleting(row)} className="hover:border-rose hover:text-rose" aria-label={t('common.actions.delete')} title={t('common.actions.delete')} />
          </>
        )}
      />

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? t('admin.common.editTitle', { title: entityTitle }) : t('admin.common.addTitle', { title: entityTitle })}
        subtitle={editing ? t('admin.common.updateSubtitle') : t('admin.common.createSubtitle')}
        size={fields.length > 6 ? 'lg' : 'md'}
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>{t('common.actions.cancel')}</Button>
            <Button onClick={save} loading={saving} icon={Plus}>{editing ? t('common.actions.saveChanges') : t('common.actions.create')}</Button>
          </>
        }
      >
        <div className="grid gap-5 sm:grid-cols-2">
          {fields.map((field) => (
            <Field key={field.name} label={fieldLabel(t, field)} required={field.required} error={errors[field.name]} className={field.colSpan === 2 ? 'sm:col-span-2' : ''} hint={field.hint}>
              {renderField(t, field, form, setForm, errors)}
            </Field>
          ))}
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={remove}
        loading={deletingBusy}
        title={t('common.dialog.deleteTitle')}
        message={t('common.dialog.deleteMessage', { name: deleting?.name || deleting?.title || t('common.thisRecord') })}
        confirmLabel={t('common.actions.delete')}
      />
    </div>
  )
}

function renderField(t, field, form, setForm, errors) {
  const value = form[field.name] ?? ''
  const change = (next) => setForm((previous) => ({ ...previous, [field.name]: next }))

  if (field.type === 'textarea') {
    return <Textarea rows={field.rows || 3} value={value} onChange={(event) => change(event.target.value)} error={errors[field.name]} placeholder={field.placeholder} />
  }
  if (field.type === 'select') {
    return (
      <Select value={value} onChange={(event) => change(event.target.value)} error={errors[field.name]}>
        <option value="">{t('admin.common.selectPlaceholder', { field: fieldLabel(t, field).toLowerCase() })}</option>
        {field.options?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </Select>
    )
  }
  if (field.type === 'checkbox') {
    return <input type="checkbox" checked={Boolean(value)} onChange={(event) => change(event.target.checked)} className="h-5 w-5 accent-[#c5a46d]" />
  }
  return (
    <Input
      type={field.type || 'text'}
      value={Array.isArray(value) ? value.join(', ') : value}
      onChange={(event) => change(event.target.value)}
      error={errors[field.name]}
      placeholder={field.placeholder}
      min={field.type === 'number' ? 0 : undefined}
      step={field.type === 'number' ? (field.step || '1') : undefined}
    />
  )
}
