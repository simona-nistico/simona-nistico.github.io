'use client'

import { useTheme } from '@zl-asica/react'
import clsx from 'clsx'
import { BookOpenText, FileUser, FolderKanban, GraduationCap, HandHelping, House, Lightbulb, Moon, Sun } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Fragment } from 'react'

interface MenuItem {
  href: string
  label: string
  icon: React.ReactElement
}

interface HeaderMenuProps {
  isMobile: boolean
  className?: string
  onClickHandler?: () => void
}

const HeaderMenu = ({ isMobile, className, onClickHandler }: HeaderMenuProps) => {
  const currentPath = usePathname()
  const { isDarkTheme, toggleTheme } = useTheme('enju-theme-color', 7)

  const menuItems: MenuItem[] = [
    { href: '/', label: 'Home', icon: <House aria-hidden="true" /> },
    { href: '/research/', label: 'Research', icon: <Lightbulb aria-hidden="true" /> },
    { href: '/publications/', label: 'Publications', icon: <BookOpenText aria-hidden="true" /> },
    { href: '/teaching/', label: 'Teaching', icon: <GraduationCap aria-hidden="true" /> },
    { href: '/projects/', label: 'Projects', icon: <FolderKanban aria-hidden="true" /> },
    { href: '/service/', label: 'Service', icon: <HandHelping aria-hidden="true" /> },
    { href: '/cv/', label: 'CV', icon: <FileUser aria-hidden="true" /> },
  ]

  return (
    <ul className={clsx('gap-4', className)}>
      {menuItems.map((item) => {
        const path = currentPath.endsWith('/') ? currentPath : `${currentPath}/`
        const isActive = item.href === '/' ? path === '/' : path.startsWith(item.href)

        return (
          <Fragment key={item.href}>
            <li className="group relative flex w-full items-center justify-center rounded-lg hover:bg-gray-light">
              <Link
                href={item.href}
                title={item.label}
                className={`relative flex w-full items-center no-underline transition-colors duration-150 group-hover:text-primary
                  ${isActive ? 'text-primary' : 'text-foreground/90'}
                  ${isMobile ? 'gap-4 px-4 py-3 text-xl font-semibold' : 'gap-2 px-2.5 py-2 text-base font-medium whitespace-nowrap'}
                `}
                onClick={onClickHandler}
                aria-current={isActive ? 'page' : undefined}
              >
                <span
                  className={`inline-flex transition-colors duration-150 group-hover:text-primary [&>svg]:h-5 [&>svg]:w-5
                  ${isActive ? 'text-primary' : 'text-foreground/90'}
                `}
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                {item.label}
              </Link>
            </li>

            {/* Mobile - Divider */}
            {isMobile && (
              <li className="w-full" aria-hidden="true">
                <div className="h-px w-full rounded-full bg-linear-to-r from-gray-light via-primary-300 to-gray-light" />
              </li>
            )}
          </Fragment>
        )
      })}

      {/* Theme Switch */}
      <li className={`${isMobile ? 'mt-4 flex w-full justify-around' : 'flex justify-center gap-4'}`}>
        <button
          type="button"
          className="text-hover-primary transition-all-300 group flex h-12 w-12 items-center justify-center rounded-full backdrop-blur-md bg-white/30 dark:bg-black/30 shadow-md hover:cursor-pointer"
          aria-label={isDarkTheme ? 'Switch to light theme' : 'Switch to dark theme'}
          aria-pressed={isDarkTheme}
          onClick={() => {
            toggleTheme()
            onClickHandler?.()
          }}
        >
          <span className="flex h-6 w-6 items-center justify-center">
            {isDarkTheme ? <Sun className="h-full w-full" aria-hidden="true" /> : <Moon className="h-full w-full" aria-hidden="true" />}
          </span>
        </button>
      </li>
    </ul>
  )
}

export default HeaderMenu
