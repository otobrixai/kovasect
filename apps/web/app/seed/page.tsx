/**
 * Browser-Based Mock Data Seeder
 * 
 * This is a simpler alternative to the TypeScript seeder that runs in the browser.
 * It creates demo users through the normal signup flow and populates data.
 * 
 * Usage:
 * 1. Go to http://localhost:3000/seed (create this page)
 * 2. Click "Seed Demo Data"
 * 3. Wait for completion
 * 
 * This approach:
 * - Doesn't require service role key
 * - Uses normal Supabase Auth signup
 * - Can be run by anyone with access to the app
 */

'use client'

import { createClient } from '@/lib/supabase/client'
import { useState } from 'react'

interface SeedProgress {
  step: string
  status: 'pending' | 'running' | 'success' | 'error'
  message?: string
}

export default function SeedPage() {
  const [progress, setProgress] = useState<SeedProgress[]>([])
  const [isSeeding, setIsSeeding] = useState(false)

  const updateProgress = (step: string, status: SeedProgress['status'], message?: string) => {
    setProgress(prev => {
      const existing = prev.find(p => p.step === step)
      if (existing) {
        return prev.map(p => p.step === step ? { step, status, message } : p)
      }
      return [...prev, { step, status, message }]
    })
  }

  const seedData = async () => {
    setIsSeeding(true)
    setProgress([])
    const supabase = createClient()

    try {
      // Step 1: Create demo users and organizations
      updateProgress('users', 'running', 'Creating demo users...')
      
      const demoUsers = [
        { email: 'alice@techcorp.demo', password: 'YourDemoPassword123!', org: 'TechCorp Solutions' },
        { email: 'bob@techcorp.demo', password: 'YourDemoPassword123!', org: 'TechCorp Solutions' },
        { email: 'eve@startupxyz.demo', password: 'YourDemoPassword123!', org: 'StartupXYZ' },
      ]

      // Note: This approach has limitations:
      // - Can't create users programmatically without service role
      // - Users must sign up manually
      // - This is more of a template/guide
      
      updateProgress('users', 'error', 'Browser-based seeding requires manual user creation. Please use the TypeScript seeder instead.')
      
      updateProgress('instructions', 'success', `
        To seed data properly:
        1. Ensure Docker is running
        2. Run: npx supabase start
        3. Get service role key: npx supabase status
        4. Add to .env.local: SUPABASE_SERVICE_ROLE_KEY=...
        5. Run: npm run seed
      `)

    } catch (error) {
      updateProgress('error', 'error', error instanceof Error ? error.message : 'Unknown error')
    } finally {
      setIsSeeding(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <h1 className="text-3xl font-bold mb-4">Mock Data Seeding</h1>
      
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
        <h2 className="font-semibold text-yellow-900 mb-2">⚠️ Note</h2>
        <p className="text-sm text-yellow-800">
          Browser-based seeding is limited. For full demo data, use the TypeScript seeder:
        </p>
        <pre className="mt-2 bg-yellow-100 p-2 rounded text-xs">
          npm run seed
        </pre>
      </div>

      <button
        onClick={seedData}
        disabled={isSeeding}
        className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSeeding ? 'Seeding...' : 'Seed Demo Data'}
      </button>

      {progress.length > 0 && (
        <div className="mt-6 space-y-2">
          {progress.map((p, idx) => (
            <div
              key={idx}
              className={`p-3 rounded-lg border ${
                p.status === 'success' ? 'bg-green-50 border-green-200' :
                p.status === 'error' ? 'bg-red-50 border-red-200' :
                p.status === 'running' ? 'bg-blue-50 border-blue-200' :
                'bg-gray-50 border-gray-200'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="font-medium">{p.step}</span>
                <span className={`text-xs px-2 py-1 rounded ${
                  p.status === 'success' ? 'bg-green-200 text-green-800' :
                  p.status === 'error' ? 'bg-red-200 text-red-800' :
                  p.status === 'running' ? 'bg-blue-200 text-blue-800' :
                  'bg-gray-200 text-gray-800'
                }`}>
                  {p.status}
                </span>
              </div>
              {p.message && (
                <p className="text-sm mt-1 whitespace-pre-wrap">{p.message}</p>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="mt-8 prose prose-sm">
        <h2>Manual Seeding Instructions</h2>
        <ol>
          <li>Ensure Supabase is running locally</li>
          <li>Get your service role key from <code>npx supabase status</code></li>
          <li>Add it to <code>apps/web/.env.local</code></li>
          <li>Run <code>npm run seed</code> from the project root</li>
        </ol>

        <h2>What Gets Created</h2>
        <ul>
          <li>4 Organizations (TechCorp, StartupXYZ, DesignStudio, ConsultingCo)</li>
          <li>10+ Demo users with different roles</li>
          <li>30+ Realistic tasks across organizations</li>
          <li>Cross-organization memberships</li>
        </ul>

        <h2>Demo Credentials</h2>
        <table>
          <thead>
            <tr>
              <th>Email</th>
              <th>Password</th>
              <th>Organization</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>alice@techcorp.demo</td>
              <td>Demo123!@#</td>
              <td>TechCorp (admin), StartupXYZ (member)</td>
            </tr>
            <tr>
              <td>eve@startupxyz.demo</td>
              <td>Demo123!@#</td>
              <td>StartupXYZ (admin)</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}
