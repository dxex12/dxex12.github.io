import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { newsPosts } from 'virtual:dxex-news'
import { ArrowLeft, ArrowRight, Calendar, User } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { siteConfig, withBasePath } from '@/config/site'
import { absoluteUrl, buildBreadcrumbSchema, buildSeoHead } from '@/lib/seo'
import { formatDate } from '@/lib/utils'

export const Route = createFileRoute('/news/$slug')({
  loader: ({ params }) => {
    const index = newsPosts.findIndex((item) => item.slug === params.slug)
    if (index === -1) {
      throw notFound()
    }
    return {
      post: newsPosts[index],
      newerPost: index > 0 ? newsPosts[index - 1] : null,
      olderPost: index < newsPosts.length - 1 ? newsPosts[index + 1] : null,
    }
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return buildSeoHead({
        title: `News — ${siteConfig.fullName}`,
        description:
          'Latest DXEX announcements, release highlights, and compatibility updates.',
        path: '/news/',
      })
    }

    const { post } = loaderData
    const postPath = `/news/${post.slug}/`
    const coverImage = post.coverImage || siteConfig.ogImagePath

    return buildSeoHead({
      title: `${post.title} — ${siteConfig.name}`,
      description: post.summary,
      path: postPath,
      type: 'article',
      image: coverImage,
      imageAlt: post.title,
      publishedTime: post.date,
      author: post.author,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'TechArticle',
          headline: post.title,
          description: post.summary,
          datePublished: post.date,
          author: {
            '@type': 'Person',
            name: post.author,
          },
          publisher: {
            '@type': 'Organization',
            name: siteConfig.name,
            url: `${siteConfig.siteUrl}/`,
            logo: {
              '@type': 'ImageObject',
              url: absoluteUrl('/images/dxex-github-avatar.png'),
            },
          },
          image: absoluteUrl(coverImage),
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': absoluteUrl(postPath),
          },
        },
        buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'News', path: '/news/' },
          { name: post.title, path: postPath },
        ]),
      ],
    })
  },
  component: NewsArticlePage,
})

function NewsArticlePage() {
  const { post, newerPost, olderPost } = Route.useLoaderData()

  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Button asChild variant="ghost" size="sm" className="-ml-3">
          <Link to="/news">
            <ArrowLeft className="size-4" />
            Back to News
          </Link>
        </Button>
      </div>

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {post.tags.map((tag) => (
            <Badge key={tag} variant="secondary">
              {tag}
            </Badge>
          ))}
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          {post.title}
        </h1>

        <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
          {post.summary}
        </p>

        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <User className="size-4" />
            {post.author}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="size-4" />
            {formatDate(post.date)}
          </span>
        </div>
      </header>

      {post.coverImage ? (
        <div className="mt-8 overflow-hidden rounded-2xl border bg-[#0c0d0e] shadow-lg">
          <img
            src={withBasePath(post.coverImage)}
            alt={post.title}
            className="w-full h-auto object-cover"
          />
        </div>
      ) : null}

      <Separator className="my-8" />

      <div
        className="prose-dxex"
        dangerouslySetInnerHTML={{ __html: post.html }}
      />

      {newerPost || olderPost ? (
        <>
          <Separator className="my-10" />
          <div className="grid gap-4 sm:grid-cols-2">
          {olderPost ? (
            <Link
              to="/news/$slug"
              params={{ slug: olderPost.slug }}
              className="group rounded-xl border bg-card p-4 transition-colors hover:border-primary/50"
            >
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
                Previous Post
              </span>
              <p className="mt-1 font-semibold group-hover:text-primary">
                {olderPost.title}
              </p>
            </Link>
          ) : (
            <div />
          )}

          {newerPost ? (
            <Link
              to="/news/$slug"
              params={{ slug: newerPost.slug }}
              className="group rounded-xl border bg-card p-4 text-right transition-colors hover:border-primary/50"
            >
              <span className="inline-flex items-center justify-end gap-1 text-xs text-muted-foreground">
                Next Post
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
              <p className="mt-1 font-semibold group-hover:text-primary">
                {newerPost.title}
              </p>
            </Link>
          ) : null}
          </div>
        </>
      ) : null}
    </article>
  )
}
