import loadingArt from '../../assets/loading.svg'
import successArt from '../../assets/Success.svg'
import failArt from '../../assets/fail.svg'

const artMap = {
  loading: loadingArt,
  success: successArt,
  error: failArt,
}

export default function AuthStatusOverlay({ status, title, message }) {
  if (!status) return null
  const art = artMap[status]
  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center rounded-sm bg-surface/92 px-6 backdrop-blur-[2px]" role="status" aria-live="polite">
      <div className="w-full max-w-xs text-center animate-fade-up">
        <img src={art} alt="" className="mx-auto h-28 w-28 object-contain" aria-hidden="true" />
        {title ? <p className="mt-4 font-display text-2xl text-fg">{title}</p> : null}
        {message ? <p className="mt-2 text-sm text-muted">{message}</p> : null}
      </div>
    </div>
  )
}
