import i18n from '../i18n'

export const required = (label) => (value) =>
  (value !== undefined && value !== null && String(value).trim() !== '') ||
  i18n.t('validation.required', { label })

export const emailRule = (value) =>
  !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || i18n.t('validation.email.invalid')

export const phoneRule = (value) =>
  !value || /^[0-9+\s()-]{7,20}$/.test(value) || i18n.t('validation.phone.invalid')

export const minLength = (length, label) => (value) =>
  !value || String(value).length >= length ||
  i18n.t('validation.minLength', { label: label || i18n.t('validation.labels.value'), length })

export const positiveNumber = (label) => (value) =>
  value === '' || value === undefined || Number(value) > 0 ||
  i18n.t('validation.positiveNumber', { label: label || i18n.t('validation.labels.value') })

export const futureDate = (value) => {
  if (!value) return i18n.t('validation.date.required')
  const selected = new Date(value)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return selected >= today || i18n.t('validation.date.future')
}

export function extractApiErrors(error) {
  if (error?.errors && typeof error.errors === 'object') return error.errors
  const details = error?.response?.data
  if (details?.errors && typeof details.errors === 'object') return details.errors
  if (details?.fieldErrors && typeof details.fieldErrors === 'object') return details.fieldErrors
  return {}
}

export function extractApiMessage(error) {
  return (
    error?.message ||
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    i18n.t('validation.generic')
  )
}
