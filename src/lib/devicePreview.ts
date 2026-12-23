// Development only: preview.html shows the app inside iPhone frames by loading it with
// `?device=iphone17&theme=light|dark`. Production builds ignore these parameters.

const params = import.meta.env.DEV ? new URLSearchParams(location.search) : undefined

/** Theme forced by the preview frame, if any. */
export function previewTheme(): 'light' | 'dark' | undefined {
  const t = params?.get('theme')
  return t === 'light' || t === 'dark' ? t : undefined
}

/** Emulates the iPhone's safe areas (notch / Dynamic Island, home indicator) inside the frame. */
export function applyDevicePreview(): void {
  if (params?.get('device')) document.documentElement.classList.add('device-preview')
}
