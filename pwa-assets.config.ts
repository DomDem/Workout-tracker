import {
  createAppleSplashScreens,
  defineConfig,
  minimal2023Preset,
} from '@vite-pwa/assets-generator/config'

// Pixel-art icon: keep edges crisp when scaling up (no smoothing).
const crisp = { kernel: 'nearest' } as const

export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...minimal2023Preset,
    transparent: { ...minimal2023Preset.transparent, resizeOptions: crisp },
    apple: {
      ...minimal2023Preset.apple,
      padding: 0,
      resizeOptions: { ...crisp, background: '#0a84ff' },
    },
    maskable: {
      ...minimal2023Preset.maskable,
      padding: 0,
      resizeOptions: { ...crisp, background: '#0a84ff' },
    },
    // Launch screens when the app is opened from the home screen (light and dark).
    appleSplashScreens: createAppleSplashScreens(
      {
        padding: 0.6,
        resizeOptions: { ...crisp, background: '#f2f2f7', fit: 'contain' },
        darkResizeOptions: { ...crisp, background: '#000000', fit: 'contain' },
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
