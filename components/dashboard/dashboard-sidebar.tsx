'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { FileText, Settings, Users, BarChart3, Plus } from 'lucide-react'
import type { Session } from 'next-auth'

interface DashboardSidebarProps {
  session: Session
}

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
    },
    {
      name: 'Users',
      href: '/admin/users',
      icon: Users,
    },
    {
      name: 'Analytics',
      href: '/admin/analytics',
      icon: BarChart3,
    },
    {
      name: 'Settings',
      href: '/admin/settings',
      icon: Settings,
    },
  ]

  const navigation = session.user.role === 'ADMIN' ? adminNavigation : userNavigation

  return (
    <aside className="w-64 bg-white dark:bg-gray-800 shadow-sm border-r border-gray-200 dark:border-gray-700 min-h-screen">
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
                      ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                      : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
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
