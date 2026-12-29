import { useEffect, useState } from 'react'
import { DxexMark } from '@/components/icons'
import { cn } from '@/lib/utils'

interface GameCoverProps {
  name: string
  imageUrl?: string
  fallbackImageUrl?: string
  className?: string
}

export function GameCover({
  name,
  imageUrl,
  fallbackImageUrl,
  className,
}: GameCoverProps) {
  const [src, setSrc] = useState(imageUrl || fallbackImageUrl || '')
  const [failed, setFailed] = useState(!imageUrl && !fallbackImageUrl)

  useEffect(() => {
    setSrc(imageUrl || fallbackImageUrl || '')
    setFailed(!imageUrl && !fallbackImageUrl)
  }, [imageUrl, fallbackImageUrl])

  const handleError = () => {
    if (fallbackImageUrl && src !== fallbackImageUrl) {
      setSrc(fallbackImageUrl)
      return
    }
    setFailed(true)
  }

  return (
    <div
      className={cn(
        'relative aspect-[460/215] w-full overflow-hidden bg-muted',
        className,
      )}
    >
      {failed || !src ? (
        <div className="flex size-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#141517] via-[#1c1a16] to-[#2a2215] p-4 text-center">
          <DxexMark className="size-8 text-[#e0a84e]" />
          <span className="line-clamp-2 text-xs font-medium text-[#ece8df]">{name}</span>
        </div>
      ) : (
        <img
          src={src}
          alt={name}
          loading="lazy"
          decoding="async"
          onError={handleError}
          className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      )}
    </div>
  )
}
