'use client'

import { FileText, Plus, Menu, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

import type { DashboardSidebarProps } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

export default function DashboardSidebar({ session }: DashboardSidebarProps) {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)

  const userNavigation = [
    {
      name: 'My Quotes',
      href: '/quotes',
      icon: FileText,
    },
    {
      name: 'New Quote',
      href: '/quotes/add',
      icon: Plus,
    },
  ]

  const adminNavigation = [
    {
      name: 'All Quotes',
      href: '/admin/quotes',
      icon: FileText,
    },
  ]

  const navigation =
    session.user.role === 'ADMIN' ? adminNavigation : userNavigation

  return (
    <>
      {/* Mobile menu button */}
      <Button
        variant='outline'
        size='sm'
        className='fixed top-4 left-4 z-50 lg:hidden'
        onClick={() => setIsOpen(!isOpen)}
      >
        <Menu className='h-4 w-4' />
      </Button>

      {/* Mobile overlay */}
      {isOpen && (
        <div
          className='fixed inset-0 z-40 bg-black/50 lg:hidden'
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'bg-sidebar border-sidebar-border min-h-screen border-r shadow-sm transition-transform duration-300 ease-in-out',
          'fixed z-40 w-64 lg:static',
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <nav className='p-4 lg:p-6'>
          {/* Mobile close button */}
          <div className='mb-4 flex justify-end lg:hidden'>
            <Button variant='ghost' size='sm' onClick={() => setIsOpen(false)}>
              <X className='h-4 w-4' />
            </Button>
          </div>

          <ul className='space-y-2'>
            {navigation.map(item => {
              const isActive = pathname === item.href
              return (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    className={cn(
                      'flex items-center space-x-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                        : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                    )}
                  >
                    <item.icon className='h-5 w-5' />
                    <span>{item.name}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
      </aside>
    </>
  )
}
