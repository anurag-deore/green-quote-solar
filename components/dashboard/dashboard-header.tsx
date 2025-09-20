'use client'

import { signOut } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { LogOut, User, Sun, Leaf } from 'lucide-react'
import { ThemeToggle } from '@/components/ui/theme-toggle'
import type { Session } from 'next-auth'

interface DashboardHeaderProps {
  session: Session
}

export default function DashboardHeader({ session }: DashboardHeaderProps) {
  const handleSignOut = () => {
    signOut({ callbackUrl: '/' })
  }

  return (
    <header className="bg-background shadow-sm border-b border-border">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Leaf className="h-8 w-8 text-green-500" />
              <h1 className="text-xl font-bold text-foreground">
                Green Quote
              </h1>
            </div>
            {session.user.role === 'ADMIN' && (
              <span className="bg-destructive/10 text-destructive text-xs font-medium px-2.5 py-0.5 rounded">
                Admin
              </span>
            )}
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <User className="h-5 w-5 text-muted-foreground" />
              <span className="text-sm font-medium text-foreground">
                {session.user.name || session.user.email}
              </span>
            </div>
            <ThemeToggle />
            <Button
              variant="outline"
              size="sm"
              onClick={handleSignOut}
              className="flex items-center space-x-2"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}
