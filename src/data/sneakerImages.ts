import heroCampaignImg from '@/assets/images/hero_campaign_sneakers_1796722519377.jpg';
import highTopImg from '@/assets/images/sneaker_basketball_hightop_1796722517981.jpg';
import chunkyRunnerImg from '@/assets/images/sneaker_chunky_runner_1796722521037.jpg';
import skateLowImg from '@/assets/images/sneaker_skate_lowtop_1796722521231.jpg';
import minimalCourtImg from '@/assets/images/sneaker_minimal_court_1796722520399.jpg';
import trailTechImg from '@/assets/images/sneaker_trail_technical_1796722521548.jpg';

import cloudWebp from '@/assets/sneakers/cloud.webp';
import cloud34Webp from '@/assets/sneakers/cloud-34.webp';
import cobaltWebp from '@/assets/sneakers/cobalt.webp';
import cobalt34Webp from '@/assets/sneakers/cobalt-34.webp';
import onyxWebp from '@/assets/sneakers/onyx.webp';
import onyx34Webp from '@/assets/sneakers/onyx-34.webp';

export type SilhouetteKey =
  | 'racing-cloud'
  | 'racing-cobalt'
  | 'racing-onyx'
  | 'basketball-hightop'
  | 'chunky-runner'
  | 'skate-lowtop'
  | 'minimal-court'
  | 'trail-technical';

export const HERO_CAMPAIGN_IMAGE = heroCampaignImg;

export const SILHOUETTE_ASSETS: Record<
  SilhouetteKey,
  {
    src: string;
    altViewSrc?: string;
    isStudioBackdrop: boolean;
    defaultFallback: string;
  }
> = {
  'racing-cloud': {
    src: cloudWebp,
    altViewSrc: cloud34Webp,
    isStudioBackdrop: false,
    defaultFallback: cloudWebp,
  },
  'racing-cobalt': {
    src: cobaltWebp,
    altViewSrc: cobalt34Webp,
    isStudioBackdrop: false,
    defaultFallback: cobaltWebp,
  },
  'racing-onyx': {
    src: onyxWebp,
    altViewSrc: onyx34Webp,
    isStudioBackdrop: false,
    defaultFallback: onyxWebp,
  },
  'basketball-hightop': {
    src: highTopImg,
    isStudioBackdrop: true,
    defaultFallback: highTopImg,
  },
  'chunky-runner': {
    src: chunkyRunnerImg,
    isStudioBackdrop: true,
    defaultFallback: chunkyRunnerImg,
  },
  'skate-lowtop': {
    src: skateLowImg,
    isStudioBackdrop: true,
    defaultFallback: skateLowImg,
  },
  'minimal-court': {
    src: minimalCourtImg,
    isStudioBackdrop: true,
    defaultFallback: minimalCourtImg,
  },
  'trail-technical': {
    src: trailTechImg,
    isStudioBackdrop: true,
    defaultFallback: trailTechImg,
  },
};

export const ORIGINAL_DEMO_MEDIA = {
  cloud: cloudWebp,
  cloud34: cloud34Webp,
  cobalt: cobaltWebp,
  cobalt34: cobalt34Webp,
  onyx: onyxWebp,
  onyx34: onyx34Webp,
};
