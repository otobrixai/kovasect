'use client'

import { Sidebar } from '@/components/sidebar'
import { Button } from '@/components/ui/button'
import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'

export function AppShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="flex min-h-screen bg-slate-50/50">
      {/* Desktop Sidebar */}
      <aside className="hidden md:block fixed inset-y-0 left-0 z-20 w-64 border-r bg-white">
        <Sidebar onClickLink={() => {}} />
      </aside>

      {/* Mobile Sidebar Overlay */}
      <div 
        className={cn(
          "fixed inset-0 z-40 bg-slate-900/50 md:hidden transition-opacity backdrop-blur-sm",
          open ? "opacity-100" : "opacity-0 pointer-events-none"
        )} 
        onClick={() => setOpen(false)} 
      />
      
      {/* Mobile Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-white transition-transform md:hidden shadow-xl",
        open ? "translate-x-0" : "-translate-x-full"
      )}>
         <div className="relative h-full">
            <Button 
                variant="ghost" 
                size="icon" 
                className="absolute top-4 right-4 z-50"
                onClick={() => setOpen(false)}
            >
                <X className="h-5 w-5" />
            </Button>
            <Sidebar onClickLink={() => setOpen(false)} />
         </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col md:ml-64 min-h-screen transition-all">
         <header className="md:hidden flex h-16 items-center border-b bg-white px-4 justify-between sticky top-0 z-10">
            <div className="flex items-center gap-2">
               <Button variant="ghost" size="icon" onClick={() => setOpen(true)}>
                  <Menu className="h-6 w-6" />
               </Button>
               <span className="font-semibold text-lg">Kovasect</span>
            </div>
         </header>

         <main className="flex-1">
            {children}
         </main>
      </div>
    </div>
  )
}
