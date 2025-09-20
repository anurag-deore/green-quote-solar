'use client'

import { Leaf, LogOut, User } from 'lucide-react'
import { signOut } from 'next-auth/react'

import { Button } from '@/components/ui/button'
import { ThemeToggle } from '@/components/ui/theme-toggle'
import type { DashboardHeaderProps } from '@/lib/types'

export default function DashboardHeader({ session }: DashboardHeaderProps) {
  const handleSignOut = () => {
    signOut({ callbackUrl: '/' })
  }

  return (
    <header className='bg-background border-border border-b shadow-sm'>
      <div className='px-4 py-3 sm:px-6 sm:py-4'>
        <div className='flex items-center justify-between'>
          <div className='flex items-center space-x-2 sm:space-x-4'>
            <div className='flex items-center space-x-2'>
              <Leaf className='h-6 w-6 text-green-500 sm:h-8 sm:w-8' />
              <h1 className='text-foreground text-lg font-bold sm:text-xl'>
                Green Quote
              </h1>
            </div>
            {session.user.role === 'ADMIN' && (
              <span className='bg-destructive/10 text-destructive hidden rounded px-2 py-0.5 text-xs font-medium sm:inline-block'>
                Admin
              </span>
            )}
          </div>

          <div className='flex items-center space-x-2 sm:space-x-4'>
            <div className='hidden items-center space-x-2 sm:flex'>
              <User className='text-muted-foreground h-5 w-5' />
              <span className='text-foreground text-sm font-medium'>
                {session.user.name || session.user.email}
              </span>
            </div>
            <ThemeToggle />
            <Button
              variant='outline'
              size='sm'
              onClick={handleSignOut}
              className='flex items-center space-x-1 sm:space-x-2'
            >
              <LogOut className='h-4 w-4' />
              <span className='hidden sm:inline'>Sign Out</span>
            </Button>
          </div>
        </div>

        {/* Mobile user info */}
        <div className='border-border mt-2 border-t pt-2 sm:hidden'>
          <div className='flex items-center space-x-2'>
            <User className='text-muted-foreground h-4 w-4' />
            <span className='text-muted-foreground text-sm'>
              {session.user.name || session.user.email}
            </span>
            {session.user.role === 'ADMIN' && (
              <span className='bg-destructive/10 text-destructive rounded px-2 py-0.5 text-xs font-medium'>
                Admin
              </span>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
