import { TaskForm } from '@/components/task-form'
import { AppShell } from '@/components/app-shell'

export default function NewTaskPage() {
  return (
    <AppShell>
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <TaskForm />
      </div>
    </AppShell>
  )
}
