'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { LayoutDashboard, Shield, Settings, LogOut } from 'lucide-react'
import { cn } from '@/lib/utils'
import { signOut } from '@/lib/auth-actions'

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Security', href: '/security', icon: Shield },
  { name: 'Setup', href: '/setup', icon: Settings },
]

export function Sidebar({ onClickLink }: { onClickLink?: () => void }) {
  const pathname = usePathname()

  return (
    <div className="flex h-full w-full flex-col bg-white">
      {/* Logo */}
      <div className="flex h-16 items-center px-6 border-b shrink-0">
        <Link href="/dashboard" className="flex items-center gap-2 font-semibold" onClick={onClickLink}>
          <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center">
            <span className="text-white font-bold text-lg">K</span>
          </div>
          <span className="text-slate-900">Kovasect</span>
        </Link>
      </div>

      {/* Nav */}
      <div className="flex-1 flex flex-col justify-between p-4 overflow-y-auto">
        <nav className="space-y-1">
          {navigation.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link key={item.href} href={item.href} onClick={onClickLink}>
                <Button
                  variant={isActive ? "secondary" : "ghost"}
                  className={cn(
                    "w-full justify-start gap-3 transition-colors",
                    isActive ? "bg-indigo-50 text-indigo-700 shadow-sm" : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                  )}
                >
                  <item.icon className={cn("h-4 w-4", isActive ? "text-indigo-600" : "text-slate-400")} />
                  {item.name}
                </Button>
              </Link>
            )
          })}
        </nav>

        {/* User / Sign Out */}
        <div className="pt-4 border-t mt-auto">
          <form action={signOut}>
             <Button variant="ghost" className="w-full justify-start gap-3 text-slate-600 hover:text-red-600 hover:bg-red-50">
               <LogOut className="h-4 w-4" />
               Sign out
             </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
