'use client'

import useSWR from 'swr'
import { FolderKanban, Clock, CheckCircle2, Activity } from 'lucide-react'
import { api, ProjectUpdate } from '@/lib/api'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { formatDistanceToNow } from '@/lib/date-utils'

interface DashboardStats {
  totalProjects: number
  projectsInProgress: number
  projectsCompleted: number
  recentUpdates: ProjectUpdate[]
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
}: {
  title: string
  value: string | number
  description: string
  icon: React.ElementType
}) {
  return (
    <Card className="border-border bg-card">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  )
}

function StatCardSkeleton() {
  return (
    <Card className="border-border bg-card">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-4 w-4" />
      </CardHeader>
      <CardContent>
        <Skeleton className="mb-1 h-8 w-16" />
        <Skeleton className="h-3 w-32" />
      </CardContent>
    </Card>
  )
}

function UpdateItem({ update }: { update: ProjectUpdate }) {
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <div className="flex gap-4 py-4">
      <Avatar className="h-9 w-9 shrink-0">
        <AvatarFallback className="bg-secondary text-secondary-foreground text-xs">
          {getInitials(update.author.name)}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 space-y-1">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">{update.author.name}</span>
          <span className="text-xs text-muted-foreground">
            {formatDistanceToNow(update.createdAt)}
          </span>
        </div>
        <p className="text-sm text-muted-foreground line-clamp-2">
          {update.comment}
        </p>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const { data: stats, isLoading } = useSWR<DashboardStats>(
    'dashboard-stats',
    () => api.getDashboardStats()
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of your project management workspace
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          <>
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </>
        ) : (
          <>
            <StatCard
              title="Total Projects"
              value={stats?.totalProjects ?? 0}
              description="All projects in the system"
              icon={FolderKanban}
            />
            <StatCard
              title="In Progress"
              value={stats?.projectsInProgress ?? 0}
              description="Projects currently active"
              icon={Clock}
            />
            <StatCard
              title="Completed"
              value={stats?.projectsCompleted ?? 0}
              description="Successfully finished projects"
              icon={CheckCircle2}
            />
          </>
        )}
      </div>

      <Card className="border-border bg-card">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-muted-foreground" />
            <CardTitle>Recent Activity</CardTitle>
          </div>
          <CardDescription>
            Latest updates across all projects
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex gap-4">
                  <Skeleton className="h-9 w-9 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-3 w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : stats?.recentUpdates && stats.recentUpdates.length > 0 ? (
            <div className="divide-y divide-border">
              {stats.recentUpdates.slice(0, 5).map((update) => (
                <UpdateItem key={update.id} update={update} />
              ))}
            </div>
          ) : (
            <div className="py-8 text-center">
              <Activity className="mx-auto h-8 w-8 text-muted-foreground/50" />
              <p className="mt-2 text-sm text-muted-foreground">
                No recent activity
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
