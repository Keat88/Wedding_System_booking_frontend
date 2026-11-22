import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PackageCard } from '../../components/public/Cards'
import { EmptyState, ErrorState, FilterSelect, LoadingState, SearchInput, SectionHeading } from '../../components/common/ui'
import { useDebouncedValue, useDocumentTitle, useFetch } from '../../hooks/useFetch'
import packageService from '../../services/packageService'

export default function Packages() {
  const { t } = useTranslation()
  useDocumentTitle(t('public.packages.documentTitle'))
  const state = useFetch(() => packageService.list({ active: true }), 'packages-page')
  const [term, setTerm] = useState('')
  const [category, setCategory] = useState('')
  const [sort, setSort] = useState('featured')
  const debouncedTerm = useDebouncedValue(term, 250)

  const items = useMemo(() => {
    let result = [...(state.data || [])]
    if (debouncedTerm) {
      const needle = debouncedTerm.toLowerCase()
      result = result.filter((item) =>
        [item.name, item.category, item.tagline, item.description].join(' ').toLowerCase().includes(needle),
      )
    }
    if (category) result = result.filter((item) => item.category === category)
    if (sort === 'price-asc') result.sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') result.sort((a, b) => b.price - a.price)
    if (sort === 'rating') result.sort((a, b) => (b.rating || 0) - (a.rating || 0))
    if (sort === 'featured') result.sort((a, b) => Number(b.featured || 0) - Number(a.featured || 0))
    return result
  }, [state.data, debouncedTerm, category, sort])

  const categories = [...new Set((state.data || []).map((item) => item.category).filter(Boolean))]

  return (
    <>
      <section className="page-hero">
        <div className="container-site relative z-10">
          <span className="eyebrow text-gold-light dark:text-gold">{t('public.packages.hero.eyebrow')}</span>
          <h1 className="display-title mt-5 text-white">{t('public.packages.hero.title')}</h1>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/70">
            {t('public.packages.hero.subtitle')}
          </p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-site">
          <SectionHeading eyebrow={t('public.packages.section.eyebrow')} title={t('public.packages.section.title')} subtitle={t('public.packages.section.subtitle')} />
          <div className="mt-9 flex flex-wrap items-center gap-3 border-y border-border py-4">
            <SearchInput value={term} onChange={setTerm} placeholder={t('public.packages.search.placeholder')} />
            <FilterSelect
              value={category}
              onChange={setCategory}
              placeholder={t('public.packages.filter.allCategories')}
              options={categories.map((item) => ({ value: item, label: item }))}
            />
            <FilterSelect
              value={sort}
              onChange={setSort}
              placeholder={t('common.sort')}
              options={[
                { value: 'featured', label: t('public.packages.sort.featuredFirst') },
                { value: 'price-asc', label: t('public.packages.sort.priceAsc') },
                { value: 'price-desc', label: t('public.packages.sort.priceDesc') },
                { value: 'rating', label: t('public.packages.sort.highestRated') },
              ]}
            />
            <span className="ml-auto text-xs text-muted">{t(items.length === 1 ? 'public.packages.count.one' : 'public.packages.count.other', { count: items.length })}</span>
          </div>

          {state.loading ? (
            <LoadingState label={t('common.loading.packages')} className="mt-10" />
          ) : state.error ? (
            <ErrorState title={t('common.error.title')} error={state.error} onRetry={state.refetch} className="mt-10" />
          ) : items.length ? (
            <div className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {items.map((item, index) => <PackageCard key={item.id} item={item} index={index} />)}
            </div>
          ) : (
            <EmptyState className="mt-10" title={t('public.packages.empty.searchTitle')} description={t('public.packages.empty.searchDescription')} action={<button type="button" className="btn btn-outline" onClick={() => { setTerm(''); setCategory('') }}>{t('common.actions.clearFilters')}</button>} />
          )}
        </div>
      </section>
    </>
  )
}
