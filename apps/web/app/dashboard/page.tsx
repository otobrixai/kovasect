import { getTasks, deleteTask } from '@/lib/task-actions'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Plus, CheckCircle2, Clock, Circle } from 'lucide-react'
import { cn } from '@/lib/utils'
import Link from 'next/link'
import { AppShell } from '@/components/app-shell'

export default async function DashboardPage() {
  const tasks = await getTasks().catch(() => [])

  return (
    <AppShell>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col gap-8">
          {/* Header Section */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900">Tasks</h1>
              <p className="mt-1 text-sm text-slate-600">Manage your organization&apos;s work</p>
            </div>
            <Link href="/dashboard/new">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                New Task
              </Button>
            </Link>
          </div>

          {/* Stats Overview */}
          <div className="grid gap-4 md:grid-cols-3">
            <StatCard 
              title="Total Tasks" 
              value={tasks.length} 
              icon={<Circle className="h-4 w-4 text-indigo-600" />}
            />
            <StatCard 
              title="In Progress" 
              value={tasks.filter(t => t.status === 'in_progress').length}
              icon={<Clock className="h-4 w-4 text-amber-600" />}
            />
            <StatCard 
              title="Completed" 
              value={tasks.filter(t => t.status === 'done').length}
              icon={<CheckCircle2 className="h-4 w-4 text-emerald-600" />}
            />
          </div>

          {/* Task List */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
            <div className="p-6">
              <h2 className="text-lg font-semibold text-slate-900">Recent Tasks</h2>
            </div>
            <div className="divide-y divide-slate-100">
              {tasks.length === 0 ? (
                <EmptyState />
              ) : (
                tasks.map((task, idx) => (
                  <div 
                    key={task.id} 
                    className="group flex items-center justify-between p-6 hover:bg-slate-50/50 transition-colors animate-in"
                    style={{ animationDelay: `${idx * 50}ms` }}
                  >
                    <div className="flex items-start gap-4">
                      <div className={cn(
                        "mt-1 h-2 w-2 rounded-full",
                        task.status === 'done' ? 'bg-emerald-500' :
                        task.status === 'in_progress' ? 'bg-amber-500' : 'bg-slate-300'
                      )} />
                      <div>
                        <h3 className="font-medium text-slate-900 group-hover:text-indigo-600 transition-colors">
                          {task.title}
                        </h3>
                        <p className="mt-1 text-sm text-slate-600 line-clamp-1">
                          {task.description || "No description provided"}
                        </p>
                        <div className="mt-2 flex items-center gap-3">
                          <Badge status={task.status} />
                          <span className="text-xs text-slate-400">
                            {new Date(task.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <form action={async () => { 'use server'; await deleteTask(task.id) }}>
                      <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 text-red-600 hover:text-red-700 hover:bg-red-50">
                        Delete
                      </Button>
                    </form>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  )
}

// Helper components
function StatCard({ title, value, icon }: { title: string, value: number, icon: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-600">{title}</p>
        {icon}
      </div>
      <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="rounded-full bg-slate-100 p-3 mb-4">
        <CheckCircle2 className="h-6 w-6 text-slate-400" />
      </div>
      <h3 className="text-sm font-semibold text-slate-900">No tasks yet</h3>
      <p className="mt-1 text-sm text-slate-500">Get started by creating a new task.</p>
    </div>
  )
}