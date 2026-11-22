
import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

export function useFetch(fetcher, key = '') {
  const { i18n } = useTranslation()

  const fetcherRef = useRef(fetcher)

  const [state, setState] = useState({
    data: null,
    loading: true,
    error: null,
  })

  const [nonce, setNonce] = useState(0)
  useEffect(() => {
    fetcherRef.current = fetcher
  }, [fetcher])

  useEffect(() => {
    let active = true

    const fetchData = async () => {
      try {
        setState(previous => ({
          ...previous,
          loading: true,
          error: null,
        }))

        const result = await fetcherRef.current()

        if (active) {
          setState({
            data: result,
            loading: false,
            error: null,
          })
        }
      } catch (error) {
        if (active) {
          setState({
            data: null,
            loading: false,
            error,
          })
        }
      }
    }

    fetchData()

    return () => {
      active = false
    }
  }, [key, nonce, i18n.language])

  const refetch = useCallback(() => {
    setNonce(value => value + 1)
  }, [])

  return { ...state, refetch }
}

export function useDebouncedValue(value, delay = 300) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebounced(value)
    }, delay)

    return () => clearTimeout(timer)
  }, [value, delay])

  return debounced
}

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title
      ? `${title} | EverAfter`
      : 'EverAfter — Wedding Management'
  }, [title])
}
