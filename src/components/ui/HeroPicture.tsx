import heroAvif480 from '@/assets/dexs-hero-480.avif'
import heroAvif800 from '@/assets/dexs-hero-800.avif'
import heroAvif1280 from '@/assets/dexs-hero-1280.avif'
import heroFallback1280 from '@/assets/dexs-hero-1280.jpg'
import heroWebp480 from '@/assets/dexs-hero-480.webp'
import heroWebp800 from '@/assets/dexs-hero-800.webp'
import heroWebp1280 from '@/assets/dexs-hero-1280.webp'

interface HeroPictureProps {
  alt: string
  sizes: string
  className?: string
  pictureClassName?: string
  loading?: 'eager' | 'lazy'
  fetchPriority?: 'high' | 'low' | 'auto'
}

export function HeroPicture({
  alt,
  sizes,
  className,
  pictureClassName = 'block h-full w-full',
  loading = 'lazy',
  fetchPriority = 'auto',
}: HeroPictureProps) {
  return (
    <picture className={pictureClassName}>
      <source
        type="image/avif"
        srcSet={`${heroAvif480} 480w, ${heroAvif800} 800w, ${heroAvif1280} 1280w`}
        sizes={sizes}
      />
      <source
        type="image/webp"
        srcSet={`${heroWebp480} 480w, ${heroWebp800} 800w, ${heroWebp1280} 1280w`}
        sizes={sizes}
      />
      <img
        src={heroFallback1280}
        width={1280}
        height={960}
        alt={alt}
        className={className}
        loading={loading}
        decoding="async"
        fetchPriority={fetchPriority}
      />
    </picture>
  )
}
