'use server'

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // The `setAll` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
      },
    }
  )
}

export async function login(formData: FormData) {
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const supabase = await createClient()

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    console.error('Login failed:', error.message)
    return
  }

  redirect('/dashboard')
}

export async function signup(formData: FormData) {
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const name = formData.get('name') as string // Organization name
  
  const supabase = await createClient()

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        displayName: name, // Initial org name stored in meta for hook? Or handled here?
      }
    }
  })

  if (error) {
    console.error('Signup failed:', error.message)
    return
  }
  
  // Note: Organization creation should ideally happen after email confirmation
  // or via a database trigger. For this demo, we'll assume auto-confirm 
  // or handle it in a separate onboarding step if needed.
  // We'll rely on the user to create an org after login if not.

  redirect('/dashboard')
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}

export async function createDefaultOrg(_formData: FormData) {
  void _formData
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    console.error('Not authenticated')
    return
  }
  
  const name = (user.user_metadata?.displayName || 'My Organization') as string
  const slug = name.toLowerCase().replace(/\s+/g, '-') + '-' + Math.random().toString(36).substring(7)
  
  // Use RPC to bypass RLS recursion/visibility issues
  const { error } = await supabase.rpc('create_organization', {
    name,
    slug
  })
    
  if (error) {
    console.error('Org creation failed:', error)
    return
  }
  
  redirect('/dashboard')
}
