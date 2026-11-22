import { Link } from 'react-router-dom'
import { ArrowRight, HeartHandshake, Leaf, Sparkles, Users } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ImageWithFallback, SectionHeading } from '../../components/common/ui'
import { useDocumentTitle } from '../../hooks/useFetch'
import { FALLBACK_IMAGES } from '../../utils/imageFallbacks'

export default function About() {
  const { t } = useTranslation()
  useDocumentTitle(t('public.about.documentTitle'))

  const values = [
    { icon: HeartHandshake, title: t('public.about.values.genuineCare.title'), text: t('public.about.values.genuineCare.text') },
    { icon: Leaf, title: t('public.about.values.thoughtfulDesign.title'), text: t('public.about.values.thoughtfulDesign.text') },
    { icon: Users, title: t('public.about.values.peopleFirst.title'), text: t('public.about.values.peopleFirst.text') },
    { icon: Sparkles, title: t('public.about.values.quietPrecision.title'), text: t('public.about.values.quietPrecision.text') },
  ]

  const steps = [
    { step: '01', title: t('public.about.process.step1Title'), text: t('public.about.process.step1Text') },
    { step: '02', title: t('public.about.process.step2Title'), text: t('public.about.process.step2Text') },
    { step: '03', title: t('public.about.process.step3Title'), text: t('public.about.process.step3Text') },
    { step: '04', title: t('public.about.process.step4Title'), text: t('public.about.process.step4Text') },
  ]

  return (
    <>
      <section className="page-hero">
        <div className="container-site relative z-10">
          <span className="eyebrow text-gold-light dark:text-gold">{t('public.about.hero.eyebrow')}</span>
          <h1 className="display-title mt-5 max-w-3xl text-white">{t('public.about.hero.title')}</h1>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/70">
            {t('public.about.hero.subtitle')}
          </p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-site grid items-center gap-12 lg:grid-cols-2">
          <div className="relative h-[420px] overflow-hidden md:h-[540px]">
            <ImageWithFallback src={FALLBACK_IMAGES.about} fallback={FALLBACK_IMAGES.about} alt={t('public.about.story.imageAlt')} className="h-full w-full" />
          </div>
          <div>
            <SectionHeading eyebrow={t('public.about.story.eyebrow')} title={t('public.about.story.title')} />
            <div className="mt-6 space-y-4 text-sm leading-relaxed text-muted">
              <p>{t('public.about.story.paragraph1')}</p>
              <p>{t('public.about.story.paragraph2')}</p>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {values.map(({ icon: Icon, title, text }) => (
                <div key={title} className="border-l-2 border-gold/60 pl-4">
                  <Icon size={20} strokeWidth={1.4} className="text-gold-dark" />
                  <h3 className="mt-2 text-lg">{title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad bg-surface-alt">
        <div className="container-site">
          <SectionHeading eyebrow={t('public.about.process.eyebrow')} title={t('public.about.process.title')} center subtitle={t('public.about.process.subtitle')} />
          <div className="mt-12 grid gap-6 md:grid-cols-4">
            {steps.map((item) => (
              <div key={item.step} className="card p-6">
                <p className="font-display text-3xl text-gold/60">{item.step}</p>
                <h3 className="mt-3 text-xl">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{item.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link to="/contact" className="btn btn-primary">{t('common.actions.startConversation')} <ArrowRight size={15} /></Link>
          </div>
        </div>
      </section>
    </>
  )
}
