import { useEffect } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ImageWithFallback } from '../common/ui'

export default function Lightbox({ images = [], index, onClose, onIndexChange }) {
  const { t } = useTranslation()

  useEffect(() => {
    if (index === null || index === undefined) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowRight') onIndexChange((index + 1) % images.length)
      if (event.key === 'ArrowLeft') onIndexChange((index - 1 + images.length) % images.length)
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [index, images.length, onClose, onIndexChange])

  if (index === null || index === undefined) return null
  const image = images[index]
  const title = typeof image === 'string' ? '' : image?.title || ''

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-charcoal/95 p-4">
      <button type="button" className="absolute right-5 top-5 z-10 rounded-full p-2 text-white/70 transition hover:text-white" onClick={onClose} aria-label={t('common.imageViewer.closeViewer')}>
        <X size={26} />
      </button>
      {images.length > 1 && (
        <>
          <button type="button" className="absolute left-3 z-10 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20 md:left-8" onClick={() => onIndexChange((index - 1 + images.length) % images.length)} aria-label={t('common.imageViewer.previous')}>
            <ChevronLeft size={24} />
          </button>
          <button type="button" className="absolute right-3 z-10 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20 md:right-8" onClick={() => onIndexChange((index + 1) % images.length)} aria-label={t('common.imageViewer.next')}>
            <ChevronRight size={24} />
          </button>
        </>
      )}
      <div className="flex max-h-full w-full max-w-5xl flex-col items-center gap-4">
        <ImageWithFallback
          src={typeof image === 'string' ? image : image?.image}
          fallback={typeof image === 'string' ? image : image?.image}
          alt={t('public.gallery.imageAlt', { title })}
          className="max-h-[76vh] w-auto bg-transparent"
          imgClassName="h-auto max-h-[76vh] w-auto rounded-sm object-contain"
          loading="eager"
        />
        <div className="text-center text-white/70">
          <p className="font-display text-lg text-white">{t('common.imageViewer.title', { title })}</p>
          <p className="text-xs uppercase tracking-[0.18em]">{t('common.imageViewer.counter', { current: index + 1, total: images.length })}</p>
        </div>
      </div>
    </div>
  )
}
