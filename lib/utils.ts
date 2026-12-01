import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Re-export the canonical slug so there is exactly one implementation.
// (The previous local copy kept underscores via `\w`, which diverged from the
// stored hyphen-slugs and broke brand lookups.)
export { slugify } from '@/lib/slug'

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}
