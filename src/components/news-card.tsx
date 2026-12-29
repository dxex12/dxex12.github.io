import { Link } from '@tanstack/react-router'
import { ArrowRight, Calendar } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { withBasePath } from '@/config/site'
import { formatDate } from '@/lib/utils'
import type { NewsPost } from '@/types/content'

export function NewsCard({ post }: { post: NewsPost }) {
  return (
    <Link
      to="/news/$slug"
      params={{ slug: post.slug }}
      className="group block h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl"
    >
      <Card className="h-full gap-4 overflow-hidden pt-0 transition-all hover:border-primary/50 hover:shadow-md">
        {post.coverImage ? (
          <div className="aspect-[16/10] w-full overflow-hidden border-b bg-[#0c0d0e]">
            <img
              src={withBasePath(post.coverImage)}
              alt={post.title}
              loading="lazy"
              className="size-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </div>
        ) : (
          <div className="h-1.5 w-full bg-gradient-to-r from-[#c98b2c] via-[#e0a84e] to-[#f3cf7a]" />
        )}

        <CardHeader className={post.coverImage ? 'pt-1' : 'pt-2'}>
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Calendar className="size-3.5" />
              {formatDate(post.date)}
            </span>
          </div>

          <CardTitle className="mt-1 transition-colors group-hover:text-primary">
            {post.title}
          </CardTitle>
        </CardHeader>

        <CardContent className="flex-1">
          <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
            {post.summary}
          </p>
        </CardContent>

        <CardFooter className="flex flex-wrap items-center justify-between gap-2 pt-0">
          <div className="flex flex-wrap gap-1.5">
            {post.tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="secondary" className="text-[11px]">
                {tag}
              </Badge>
            ))}
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
            Read
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </CardFooter>
      </Card>
    </Link>
  )
}
