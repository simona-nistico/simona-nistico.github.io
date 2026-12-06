import type { NextConfig } from 'next'
import createMDX from '@next/mdx'

/**
 * Static export for GitHub Pages (https://simona-nistico.github.io).
 * Pages are written to out/ as folder/index.html, so old links without the
 * trailing slash (/research, /teaching) keep working.
 */
const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  pageExtensions: ['md', 'mdx', 'ts', 'tsx'],
  images: {
    unoptimized: true,
  },
}

const withMDX = createMDX({
  options: {
    remarkPlugins: [
      'remark-frontmatter',
      'remark-mdx-frontmatter',
      'remark-gfm',
      'remark-gemoji',
      'remark-math',
    ],
    rehypePlugins: [
      ['rehype-katex', { strict: true, throwOnError: true }],
      'rehype-unwrap-images',
    ],
  },
})

export default withMDX(nextConfig)
