import type { Metadata } from 'next'
import { IBM_Plex_Serif, Inter, JetBrains_Mono } from 'next/font/google'
import { BackToTop, Footer, Header, ScrollPositionBar } from '@/components/common/layout'
import { EnjuConfig } from '@/enju.config'
import { buildMetadata } from '@/lib'
import { showRss } from '@/lib/configHelper'
import { HomePageDescription } from '@/utils/pages-description'
import './globals.css'

const inter = Inter({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-roboto',
  display: 'swap',
  preload: true,
})

const IBMPlexSerif = IBM_Plex_Serif({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-ibm-plex-serif',
  display: 'swap',
})

const jetBrainsMono = JetBrains_Mono({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
})

export const metadata: Metadata = buildMetadata({
  title: EnjuConfig.title,
  description: HomePageDescription,
  urlPath: '/',
  ogType: 'website',
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        {/* Google Analytics, as on the previous site, loaded after the page so it does not block rendering.
            Consent banner or cookie-less analytics still to be decided. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-R85RE5P8HN');addEventListener('load',function(){var l=function(){var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=G-R85RE5P8HN';document.head.appendChild(s)};'requestIdleCallback'in window?requestIdleCallback(l,{timeout:4000}):setTimeout(l,2000)});`,
          }}
        />
      </head>
      {showRss && <link rel="alternate" type="application/rss+xml" href="/feed.xml" title={`${EnjuConfig.subTitle} - RSS Feed`} />}
      <body
        className={`${inter.variable} ${IBMPlexSerif.variable} ${jetBrainsMono.variable} font-sans flex max-h-full min-h-screen flex-col antialiased`}
      >
        <ScrollPositionBar />
        <BackToTop />
        <Header />
        <div
          id="main-content"
          tabIndex={-1}
          className="grow mt-20 px-4 sm:px-6 motion-safe:animate-mask-reveal"
        >
          {children}
        </div>
        <Footer />
      </body>
    </html>
  )
}
