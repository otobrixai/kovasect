import { login, signup } from '@/lib/auth-actions'
import { Button } from '@/components/ui/button'

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">
            Welcome to Kovasect
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Secure multi-tenant task management
          </p>
        </div>

        <div className="bg-white px-8 py-10 shadow-xl shadow-slate-200/50 rounded-2xl border border-slate-200">
          <form className="space-y-6">
            <div className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Email address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  className="block w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all sm:text-sm"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  className="block w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all sm:text-sm"
                  placeholder="••••••••"
                />
              </div>

              <div>
                <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Organization Name <span className="text-slate-400 font-normal">(new users)</span>
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  className="block w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all sm:text-sm"
                  placeholder="Acme Inc."
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <Button formAction={login} className="flex-1">
                Sign in
              </Button>
              <Button formAction={signup} variant="secondary" className="flex-1">
                Create account
              </Button>
            </div>
          </form>
        </div>

        <p className="text-center text-xs text-slate-500">
          Protected by Supabase Row Level Security. Data isolation enforced at database level.
        </p>
      </div>
    </div>
  )
}