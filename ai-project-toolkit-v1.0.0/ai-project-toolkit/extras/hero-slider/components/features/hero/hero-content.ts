export type ZoomOrigin =
  | 'center'
  | 'top left'
  | 'top right'
  | 'bottom left'
  | 'bottom right';

export type NonEmptyReadonlyArray<T> = readonly [T, ...T[]];

export interface HeroSlide {
  /** Path under `/public`. */
  readonly src: string;
  /** Maintainer note only. Slides are decorative, so they render with `alt=""`. */
  readonly description: string;
  /** CSS `object-position`. Keeps the subject in frame on narrow screens. */
  readonly objectPosition: string;
  /** Ken Burns zoom anchor. Vary it per slide so the motion never feels repetitive. */
  readonly zoomOrigin: ZoomOrigin;
}

export type HeroSlides = NonEmptyReadonlyArray<HeroSlide>;

export interface HeroLink {
  readonly label: string;
  readonly href: string;
}

export interface HeroContent {
  readonly headline: string;
  readonly description: string;
  readonly primaryCta: HeroLink;
  readonly secondaryCta: HeroLink;
}

export const HERO_SLIDES: HeroSlides = [
  {
    src: '/images/hero/slide-1.jpg',
    description: 'Describe slide 1 for maintainers',
    objectPosition: '50% 50%',
    zoomOrigin: 'center',
  },
  {
    src: '/images/hero/slide-2.jpg',
    description: 'Describe slide 2 for maintainers',
    objectPosition: '50% 45%',
    zoomOrigin: 'top left',
  },
  {
    src: '/images/hero/slide-3.jpg',
    description: 'Describe slide 3 for maintainers',
    objectPosition: '50% 40%',
    zoomOrigin: 'bottom right',
  },
];

/** Replace with your own copy. Confirm the route names below exist in your app. */
export const HERO_CONTENT: HeroContent = {
  headline: 'Your headline here.',
  description: 'One or two sentences on what the product does and for whom.',
  primaryCta: { label: 'Get started', href: '/register' },
  secondaryCta: { label: 'Learn more', href: '/about' },
};
