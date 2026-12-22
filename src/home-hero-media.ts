export const homeHeroMedia = {
  desktopVideo: '/assets/video/home-hero-img9682.mp4',
  mobileVideo: '/assets/video/home-hero-img9682-mobile.mp4',
  poster: '/assets/images/home-hero-img9682-poster.webp',
}

const previousHomeHeroMedia = {
  desktopVideo: '/assets/video/home-hero-client-dec-2026.mp4',
  mobileVideo: '/assets/video/home-hero-client-dec-2026-mobile.mp4',
  poster: '/assets/images/home-hero-client-dec-2026-poster.webp',
}

export function resolveHomeHeroAsset(key: keyof typeof homeHeroMedia, source?: string) {
  // Records seeded before the video update still point to the previous assets.
  return source && source !== previousHomeHeroMedia[key] ? source : homeHeroMedia[key]
}
