import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { VenueCard } from '../../components/public/Cards'
import { EmptyState, ErrorState, FilterSelect, LoadingState, SearchInput, SectionHeading } from '../../components/common/ui'
import { useDebouncedValue, useDocumentTitle, useFetch } from '../../hooks/useFetch'
import venueService from '../../services/venueService'

export default function Venues() {
  const { t } = useTranslation()
  useDocumentTitle(t('public.venues.documentTitle'))
  const state = useFetch(() => venueService.list({ active: true }), 'venues-page')
  const [term, setTerm] = useState('')
  const [type, setType] = useState('')
  const [capacity, setCapacity] = useState('')
  const debounced = useDebouncedValue(term, 250)

  const items = useMemo(() => {
    let result = [...(state.data || [])]
    if (debounced) {
      const needle = debounced.toLowerCase()
      result = result.filter((item) => [item.name, item.location, item.type, item.description].join(' ').toLowerCase().includes(needle))
    }
    if (type) result = result.filter((item) => item.type === type)
    if (capacity === '100') result = result.filter((item) => item.capacity <= 100)
    if (capacity === '200') result = result.filter((item) => item.capacity > 100 && item.capacity <= 200)
    if (capacity === '201') result = result.filter((item) => item.capacity > 200)
    return result
  }, [state.data, debounced, type, capacity])

  const types = [...new Set((state.data || []).map((item) => item.type).filter(Boolean))]

  return (
    <>
      <section className="page-hero">
        <div className="container-site relative z-10">
          <span className="eyebrow text-gold-light dark:text-gold">{t('public.venues.hero.eyebrow')}</span>
          <h1 className="display-title mt-5 text-white">{t('public.venues.hero.title')}</h1>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/70">
            {t('public.venues.hero.subtitle')}
          </p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-site">
          <SectionHeading eyebrow={t('public.venues.section.eyebrow')} title={t('public.venues.section.title')} subtitle={t('public.venues.section.subtitle')} />
          <div className="mt-9 flex flex-wrap items-center gap-3 border-y border-border py-4">
            <SearchInput value={term} onChange={setTerm} placeholder={t('public.venues.search.placeholder')} />
            <FilterSelect value={type} onChange={setType} placeholder={t('public.venues.filter.allTypes')} options={types.map((item) => ({ value: item, label: item }))} />
            <FilterSelect
              value={capacity}
              onChange={setCapacity}
              placeholder={t('public.venues.filter.anyCapacity')}
              options={[
                { value: '100', label: t('public.venues.filter.upTo100') },
                { value: '200', label: t('public.venues.filter.from100To200') },
                { value: '201', label: t('public.venues.filter.over200') },
              ]}
            />
            <span className="ml-auto text-xs text-muted">{t(items.length === 1 ? 'public.venues.count.one' : 'public.venues.count.other', { count: items.length })}</span>
          </div>

          {state.loading ? (
            <LoadingState label={t('common.loading.venues')} className="mt-10" />
          ) : state.error ? (
            <ErrorState title={t('common.error.title')} error={state.error} onRetry={state.refetch} className="mt-10" />
          ) : items.length ? (
            <div className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {items.map((item, index) => <VenueCard key={item.id} item={item} index={index} />)}
            </div>
          ) : (
            <EmptyState className="mt-10" title={t('public.venues.empty.searchTitle')} description={t('public.venues.empty.searchDescription')} action={<button type="button" className="btn btn-outline" onClick={() => { setTerm(''); setType(''); setCapacity('') }}>{t('common.actions.clearFilters')}</button>} />
          )}
        </div>
      </section>
    </>
  )
}
