import GalleryRing from './GalleryRing'
import type { GalleryItem } from '../../content/gallery'

interface GalleryAdapterProps {
  useMotionPlus?: boolean
  items?: GalleryItem[]
}

/**
 * Clean decoupled swap point between Path A (Motion+ paid <Gallery>)
 * and Path B (Rotating 3D Ring Carousel + Lightbox with Framer Motion)
 */
export default function GalleryAdapter({ useMotionPlus = false, items }: GalleryAdapterProps) {
  if (useMotionPlus) {
    console.info('Motion+ path requested. Using GalleryRing until token is configured.')
  }

  return <GalleryRing items={items} />
}

