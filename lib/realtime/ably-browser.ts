
'use client'

type AblyBrowserSdk = {
  Realtime: new (options: Record<string, unknown>) => any
}

declare global {
  interface Window {
    Ably?: AblyBrowserSdk
  }
}

let loadingPromise: Promise<AblyBrowserSdk> | null = null

export function loadAblyBrowserSdk(): Promise<AblyBrowserSdk> {
  if (typeof window === 'undefined') {
    return Promise.reject(
      new Error('Ably hanya dapat dimuat di browser.')
    )
  }

  if (window.Ably?.Realtime) {
    return Promise.resolve(window.Ably)
  }

  if (loadingPromise) {
    return loadingPromise
  }

  loadingPromise = new Promise<AblyBrowserSdk>((resolve, reject) => {
    let script = document.querySelector<HTMLScriptElement>(
      'script[data-ellaria-ably-sdk]'
    )

    const handleLoad = () => {
      if (window.Ably?.Realtime) {
        resolve(window.Ably)
      } else {
        reject(new Error('SDK Ably berhasil dimuat tetapi tidak tersedia.'))
      }
    }

    const handleError = () => {
      reject(new Error('Gagal memuat SDK realtime.'))
    }

    if (!script) {
      script = document.createElement('script')
      script.src = 'https://cdn.ably.com/lib/ably.min-2.js'
      script.async = true
      script.dataset.ellariaAblySdk = 'true'
      script.addEventListener('load', handleLoad, { once: true })
      script.addEventListener('error', handleError, { once: true })
      document.head.appendChild(script)
    } else {
      script.addEventListener('load', handleLoad, { once: true })
      script.addEventListener('error', handleError, { once: true })
    }
  }).catch((error) => {
    loadingPromise = null
    throw error
  })

  return loadingPromise
}
    
