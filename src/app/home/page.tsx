import type { Metadata } from 'next'

/** The old Angular site used /home: send visitors and bookmarks to the homepage. */
export const metadata: Metadata = {
  title: 'Redirecting to the homepage',
  robots: { index: false, follow: true },
  alternates: { canonical: 'https://simona-nistico.github.io/' },
}

export default function HomeRedirect() {
  return (
    <main className="max-w-4xl mx-auto px-4 py-12">
      <meta httpEquiv="refresh" content="0;url=/" />
      <p>
        This page has moved to the
        {' '}
        <a href="/" className="underline-interactive">homepage</a>
        .
      </p>
    </main>
  )
}
