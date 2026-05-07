import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility for merging Tailwind classes with clsx.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Generates a deep link URL for a specific view and parameters.
 * Used for social sharing and direct navigation.
 */
export function generateDeepLink(view: string, params: Record<string, string> = {}) {
  const url = new URL(window.location.origin + window.location.pathname);
  url.searchParams.set('view', view);
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, value);
  });
  return url.toString();
}
