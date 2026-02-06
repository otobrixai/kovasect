'use client'

import { createDefaultOrg } from '@/lib/auth-actions'
import { Button } from '@/components/ui/button'
import { AppShell } from '@/components/app-shell'

export default function SetupPage() {
  return (
    <AppShell>
      <div className="flex flex-col items-center justify-center p-4 min-h-[calc(100vh-4rem)]">
        <div className="max-w-md w-full text-center space-y-6 bg-white p-8 rounded-xl shadow-lg">
          <h1 className="text-2xl font-bold text-slate-900">Account Setup</h1>
          <p className="text-slate-600">
            It looks like your organization wasn&apos;t created automatically. 
            Use the button below to fix your account.
          </p>
          
          <form action={createDefaultOrg}>
            <Button size="lg" className="w-full">
              Configure Account
            </Button>
          </form>
        </div>
      </div>
    </AppShell>
  )
}
