import React, { useEffect, useState } from 'react'

export default function PwaControls() {
  const [installPrompt, setInstallPrompt] = useState(null)
  const [registration, setRegistration] = useState(null)
  const [updateReady, setUpdateReady] = useState(false)
  const [installed, setInstalled] = useState(false)
  const [checking, setChecking] = useState(false)

  useEffect(() => {
    const onBeforeInstall = (event) => {
      event.preventDefault()
      setInstallPrompt(event)
    }
    const onInstalled = () => {
      setInstalled(true)
      setInstallPrompt(null)
    }
    setInstalled(window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true)
    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)

    let active = true
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, { scope: import.meta.env.BASE_URL })
        .then((reg) => {
          if (!active) return
          setRegistration(reg)
          if (reg.waiting) setUpdateReady(true)
          reg.addEventListener('updatefound', () => {
            const worker = reg.installing
            if (!worker) return
            worker.addEventListener('statechange', () => {
              if (worker.state === 'installed' && navigator.serviceWorker.controller) setUpdateReady(true)
            })
          })
        })
        .catch((error) => console.warn('No se pudo registrar el modo sin conexión:', error))
    }
    return () => {
      active = false
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return
    const onControllerChange = () => window.location.reload()
    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange)
    return () => navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange)
  }, [])

  async function installApp() {
    if (!installPrompt) return
    await installPrompt.prompt()
    await installPrompt.userChoice
    setInstallPrompt(null)
  }

  async function checkForUpdates() {
    if (!registration) return
    setChecking(true)
    try {
      await registration.update()
      if (registration.waiting) setUpdateReady(true)
    } finally {
      setChecking(false)
    }
  }

  function applyUpdate() {
    const waiting = registration?.waiting
    if (waiting) waiting.postMessage({ type: 'SKIP_WAITING' })
    else checkForUpdates()
  }

  if (updateReady) {
    return <button className="pwa-boton pwa-actualizar" onClick={applyUpdate} title="Instalar la versión más reciente">↻ Actualizar</button>
  }
  if (installPrompt) {
    return <button className="pwa-boton" onClick={installApp}>＋ Instalar app</button>
  }
  if (installed) {
    return <button className="pwa-boton pwa-instalada" onClick={checkForUpdates} disabled={checking} title="Buscar una versión nueva">{checking ? 'Comprobando…' : '✓ App instalada'}</button>
  }
  return <button className="pwa-boton" onClick={checkForUpdates} disabled={!registration || checking} title="Comprobar si hay una versión nueva">{checking ? 'Comprobando…' : '↻ Buscar actualización'}</button>
}
