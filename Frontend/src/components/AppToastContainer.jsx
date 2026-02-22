import { useEffect, useState } from 'react'
import { ToastContainer } from 'react-toastify'

const getAppTheme = () => {
  const htmlTheme = document.documentElement.getAttribute('data-theme')
  const bodyTheme = document.body.getAttribute('data-theme')
  const resolvedTheme = htmlTheme || bodyTheme

  if (resolvedTheme === 'light' || resolvedTheme === 'dark') {
    return resolvedTheme
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

const AppToastContainer = () => {
  const [theme, setTheme] = useState(getAppTheme)

  useEffect(() => {
    const syncTheme = () => setTheme(getAppTheme())

    const observer = new MutationObserver(syncTheme)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    observer.observe(document.body, { attributes: true, attributeFilter: ['data-theme'] })

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    mediaQuery.addEventListener('change', syncTheme)

    return () => {
      observer.disconnect()
      mediaQuery.removeEventListener('change', syncTheme)
    }
  }, [])

  return (
    <ToastContainer
      theme={theme}
      position='bottom-right'
      autoClose={2200}
      hideProgressBar={true}
      newestOnTop
      closeOnClick
      pauseOnFocusLoss={false}
      draggable
      pauseOnHover
      toastClassName='custom-toast'
      bodyClassName='custom-toast-body'
      progressClassName='custom-toast-progress'
    />
  )
}

export default AppToastContainer
