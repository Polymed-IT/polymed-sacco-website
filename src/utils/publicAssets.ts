/**
 * Polymed SACCO — Protected Public Website Asset Registry
 * 
 * ARCHITECTURAL PROTECTION DIRECTIVE:
 * This registry holds immutable, canonical references to all public website
 * image assets. IT Super Admin dashboard modifications and media updates
 * MUST NEVER delete, overwrite, or mutate these baseline assets.
 */

import type React from 'react';

const polymedLogoAsset = '/images/polymed_logo.webp';
const heroSlide1Asset = '/images/hero_slide1.jpg';
const heroSlide2Asset = '/images/hero_slide2.jpg';
const heroSlide3Asset = '/images/hero_slide3.jpg';
const aboutConsultationAsset = '/images/about_consultation.jpg';
const aboutPolymedAsset = '/images/about_polymed.jpg';
const downloadButtonAsset = '/images/download_button.jpg';
const downloadIconTransparentAsset = '/images/download_icon_transparent.png';

export interface ProtectedAsset {
  key: string;
  label: string;
  category: 'logo' | 'hero' | 'about' | 'downloads' | 'news' | 'products' | 'careers';
  primaryUrl: string;
  fallbackPublicUrl: string;
  secondaryFallbackUrl?: string;
  description: string;
}

export const PROTECTED_PUBLIC_ASSETS: Record<string, ProtectedAsset> = {
  // 1. Polymed SACCO Official Logo
  POLYMED_LOGO: {
    key: 'POLYMED_LOGO',
    label: 'Polymed SACCO Official Logo',
    category: 'logo',
    primaryUrl: polymedLogoAsset,
    fallbackPublicUrl: '/images/polymed_logo.webp',
    secondaryFallbackUrl: 'https://lh3.googleusercontent.com/d/1UoLYB2n3JcHaM0VD5Fq9HQkHwlti9cLh',
    description: 'Official Polymed SACCO emblem and typography logo used across headers, footers, and modals.',
  },

  // 2. Homepage Hero Slider — Slide 1: Members & Professionals
  HERO_SLIDE_1: {
    key: 'HERO_SLIDE_1',
    label: 'Polymed SACCO Members & Professionals (Hero Slide 1)',
    category: 'hero',
    primaryUrl: heroSlide1Asset,
    fallbackPublicUrl: '/images/hero_slide1.jpg',
    secondaryFallbackUrl: '/images/hero_home_main.jpg',
    description: 'Diverse group of healthcare workers, civil servants, and professionals representing Polymed SACCO members.',
  },

  // 3. Homepage Hero Slider — Slide 2: Affordable Loans
  HERO_SLIDE_2: {
    key: 'HERO_SLIDE_2',
    label: 'Affordable Loans & Flexible Solutions (Hero Slide 2)',
    category: 'hero',
    primaryUrl: '/images/affordable.webp',
    fallbackPublicUrl: '/images/affordable.webp',
    description: 'Polymed SACCO Affordable Loans & Flexible Solutions banner photograph.',
  },

  // 4. Homepage Hero Slider — Slide 3: Savings & Share Capital
  HERO_SLIDE_3: {
    key: 'HERO_SLIDE_3',
    label: 'High Returns on Savings & Share Capital (Hero Slide 3)',
    category: 'hero',
    primaryUrl: '/images/higher-returns.webp',
    fallbackPublicUrl: '/images/higher-returns.webp',
    description: 'Polymed SACCO Higher Returns on Savings & Share Capital banner photograph.',
  },

  // 5. About Us — Financial Consultation Overview
  ABOUT_CONSULTATION: {
    key: 'ABOUT_CONSULTATION',
    label: 'About Us Advisory Consultation Banner',
    category: 'about',
    primaryUrl: '/images/about-us.webp',
    fallbackPublicUrl: '/images/about-us.webp',
    description: 'Authentic Polymed SACCO Board of Directors and Management meeting room photograph.',
  },

  // 6. About Us — Institutional Overview
  ABOUT_POLYMED: {
    key: 'ABOUT_POLYMED',
    label: 'Polymed SACCO Headquarters & Community',
    category: 'about',
    primaryUrl: '/images/about-us.webp',
    fallbackPublicUrl: '/images/about-us.webp',
    description: 'Authentic Polymed SACCO Board of Directors and Management meeting room photograph.',
  },

  // 7. Downloads — Official Downloads Graphic
  DOWNLOAD_BUTTON: {
    key: 'DOWNLOAD_BUTTON',
    label: 'Official Download Action Graphic',
    category: 'downloads',
    primaryUrl: '/images/download.webp',
    fallbackPublicUrl: '/images/download.webp',
    description: 'Polymed SACCO official forms and documents download image.',
  },

  // 8. Downloads — Transparent Icon
  DOWNLOAD_ICON_TRANSPARENT: {
    key: 'DOWNLOAD_ICON_TRANSPARENT',
    label: 'Download Icon Transparent',
    category: 'downloads',
    primaryUrl: downloadIconTransparentAsset,
    fallbackPublicUrl: '/images/download_icon_transparent.png',
    description: 'Transparent icon asset for document download portals.',
  },

  // 9. Contact Us — Help Section
  HELP_IMAGE: {
    key: 'HELP_IMAGE',
    label: 'Contact Us Help Support',
    category: 'about',
    primaryUrl: '/images/help.webp',
    fallbackPublicUrl: '/images/help.webp',
    description: 'Polymed SACCO member support and contact assistance photograph.',
  },

  // 10. News — Updates Section
  NEWS_IMAGE: {
    key: 'NEWS_IMAGE',
    label: 'News & Cooperative Updates',
    category: 'news',
    primaryUrl: '/images/news.webp',
    fallbackPublicUrl: '/images/news.webp',
    description: 'Polymed SACCO news, announcements, and updates photograph.',
  },

  // 11. Homepage — Join Us Section
  JOIN_US_IMAGE: {
    key: 'JOIN_US_IMAGE',
    label: 'Join Polymed SACCO Today',
    category: 'products',
    primaryUrl: '/images/join-us.webp',
    fallbackPublicUrl: '/images/join-us.webp',
    description: 'Polymed SACCO membership invitation photograph.',
  },

  // 12. Careers — Careers Team Section
  CAREERS_IMAGE: {
    key: 'CAREERS_IMAGE',
    label: 'Polymed SACCO Careers Team',
    category: 'careers',
    primaryUrl: '/images/careers.webp',
    fallbackPublicUrl: '/images/careers.webp',
    description: 'Polymed SACCO Careers Team photograph.',
  },
};

/**
 * Helper to get a stable, fail-safe image src with fallback protection
 */
export function getProtectedAssetUrl(key: keyof typeof PROTECTED_PUBLIC_ASSETS): string {
  const asset = PROTECTED_PUBLIC_ASSETS[key];
  if (!asset) return '';
  return asset.primaryUrl || asset.fallbackPublicUrl;
}

/**
 * Handle image error and gracefully cascade through fallback URLs
 */
export function handleProtectedImageError(
  event: React.SyntheticEvent<HTMLImageElement, Event>,
  key: keyof typeof PROTECTED_PUBLIC_ASSETS
) {
  const asset = PROTECTED_PUBLIC_ASSETS[key];
  if (!asset) return;

  const img = event.currentTarget;
  if (img.src !== asset.fallbackPublicUrl && !img.src.endsWith(asset.fallbackPublicUrl)) {
    img.src = asset.fallbackPublicUrl;
  } else if (asset.secondaryFallbackUrl && img.src !== asset.secondaryFallbackUrl && !img.src.endsWith(asset.secondaryFallbackUrl)) {
    img.src = asset.secondaryFallbackUrl;
  }
}
