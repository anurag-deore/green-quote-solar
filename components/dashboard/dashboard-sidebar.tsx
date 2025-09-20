'use client'

import { FileText, Settings, Users, BarChart3, Plus } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Session } from 'next-auth'

import { cn } from '@/lib/utils'
import type { DashboardSidebarProps } from '@/lib/types'

export default function DashboardSidebar({ session }: DashboardSidebarProps) {
  const pathname = usePathname()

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
    }
  ]

  const navigation = session.user.role === 'ADMIN' ? adminNavigation : userNavigation

  return (
    <aside className="w-64 bg-sidebar shadow-sm border-r border-sidebar-border min-h-screen">
      <nav className="p-6">
        <ul className="space-y-2">
          {navigation.map((item) => {
            const isActive = pathname === item.href
            return (
              <li key={item.name}>
                <Link
                  href={item.href}
                  className={cn(
                    'flex items-center space-x-3 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                      : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                  )}
                >
                  <item.icon className="h-5 w-5" />
                  <span>{item.name}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </aside>
  )
}
