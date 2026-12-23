import {
  createAppleSplashScreens,
  defineConfig,
  minimal2023Preset,
} from '@vite-pwa/assets-generator/config'

// Lossless PNGs: flat colours stay exact.
const png = { compressionLevel: 9, quality: 100 } as const

export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...minimal2023Preset,
    png,
    apple: {
      ...minimal2023Preset.apple,
      padding: 0,
      resizeOptions: { background: '#0d0d0c' },
    },
    maskable: {
      ...minimal2023Preset.maskable,
      padding: 0,
      resizeOptions: { background: '#0d0d0c' },
    },
    // Launch screens when the app is opened from the home screen (light and dark).
    appleSplashScreens: createAppleSplashScreens(
      {
        padding: 0.6,
        png,
        resizeOptions: { background: '#e8e7e2', fit: 'contain' },
        darkResizeOptions: { background: '#0d0d0c', fit: 'contain' },
        linkMediaOptions: {
          log: false,
          addMediaScreen: true,
          basePath: '/Workout-tracker/',
          xhtml: false,
        },
      },
      [
        'iPhone SE 4.7"',
        'iPhone 13 mini',
        'iPhone 13',
        'iPhone 14 Plus',
        'iPhone 15',
        'iPhone 15 Pro',
        'iPhone 15 Plus',
        'iPhone 15 Pro Max',
        'iPhone 16',
        'iPhone 16 Pro',
        'iPhone 16 Pro Max',
        'iPhone 17',
        'iPhone 17 Pro',
        'iPhone 17 Pro Max',
        'iPhone Air',
      ],
    ),
  },
  images: ['public/icon.svg'],
})
