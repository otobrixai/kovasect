'use server'

import { createClient } from './auth-actions' // Reuse the server client creator
import { TaskUpdateInput, Task } from '@core/schema'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { SupabaseClient } from '@supabase/supabase-js'

async function getUserOrg(supabase: SupabaseClient) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')
  
  // TODO: Implement org switcher for multi-org support
  // For now, get the first org they are a member of
  const { data: members, error } = await supabase
    .from('organization_members')
    .select('organization_id, role')
    .eq('user_id', user.id)
    .limit(1)
    .single()
    
  if (error || !members) {
    console.error('getUserOrg Error:', { 
      userId: user.id, 
      error, 
      members,
      msg: 'No organization found' 
    })
    throw new Error('No organization found. Please contact support.')
  }
  
  return { orgId: members.organization_id, userId: user.id, role: members.role }
}

export async function getTasks() {
  const supabase = await createClient()
  const { orgId } = await getUserOrg(supabase)

  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('organization_id', orgId)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  
  return (data || []).map((task: Record<string, unknown>) => ({
    ...task,
    createdAt: task.created_at,
    updatedAt: task.updated_at,
    organizationId: task.organization_id,
    createdBy: task.created_by
  })) as Task[]
}

export async function createTask(formData: FormData) {
  const title = formData.get('title') as string
  const description = formData.get('description') as string
  const status = formData.get('status') as 'todo' | 'in_progress' | 'done' || 'todo'

  const supabase = await createClient()
  const { orgId, userId } = await getUserOrg(supabase)

  const taskData = {
    title,
    description,
    status,
    organization_id: orgId,
    created_by: userId
  }

  const { error } = await supabase
    .from('tasks')
    .insert(taskData)

  if (error) {
    console.error('Failed to create task:', error.message)
    return
  }
  
  revalidatePath('/dashboard')
  redirect('/dashboard')
}

export async function updateTask(id: string, updates: TaskUpdateInput) {
  const supabase = await createClient()
  // RLS will handle the permission check, but good to be explicit if needed
  
  const { error } = await supabase
    .from('tasks')
    .update(updates)
    .eq('id', id)

  if (error) return { error: error.message }
  revalidatePath('/dashboard')
  return { success: true }
}

export async function deleteTask(id: string) {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('tasks')
    .delete()
    .eq('id', id)

  if (error) return { error: error.message }
  revalidatePath('/dashboard')
  return { success: true }
}
