'use client'

import useSWR from 'swr'
import Link from 'next/link'
import { MessageSquare, ExternalLink } from 'lucide-react'
import { api, ProjectUpdate } from '@/lib/api'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyMedia } from '@/components/ui/empty'
import { formatDistanceToNow } from '@/lib/date-utils'

interface DashboardStats {
  totalProjects: number
  projectsInProgress: number
  projectsCompleted: number
  recentUpdates: ProjectUpdate[]
}

function UpdateCard({ update }: { update: ProjectUpdate }) {
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <Card className="border-border bg-card transition-colors hover:bg-accent/50">
      <CardContent className="p-4">
        <div className="flex gap-4">
          <Avatar className="h-10 w-10 shrink-0">
            <AvatarFallback className="bg-secondary text-secondary-foreground text-xs">
              {getInitials(update.author.name)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-medium">{update.author.name}</span>
                <span className="text-xs text-muted-foreground">
                  {formatDistanceToNow(update.createdAt)}
                </span>
              </div>
              <Link
                href={`/projects/${update.projectId}`}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
              >
                View Project
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">
              {update.comment}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function UpdateCardSkeleton() {
  return (
    <Card className="border-border bg-card">
      <CardContent className="p-4">
        <div className="flex gap-4">
          <Skeleton className="h-10 w-10 rounded-full" />
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-16" />
            </div>
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default function UpdatesPage() {
  const { data: stats, isLoading } = useSWR<DashboardStats>(
    'dashboard-stats',
    () => api.getDashboardStats()
  )

  const updates = stats?.recentUpdates ?? []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Updates</h1>
        <p className="text-muted-foreground">
          Recent activity across all your projects
        </p>
      </div>

      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Activity Feed
          </CardTitle>
          <CardDescription>
            All recent updates from projects you&apos;re part of
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <UpdateCardSkeleton key={i} />
              ))}
            </div>
          ) : updates.length > 0 ? (
            <div className="space-y-4">
              {updates.map((update) => (
                <UpdateCard key={update.id} update={update} />
              ))}
            </div>
          ) : (
            <Empty>
              <EmptyMedia variant="icon">
                <MessageSquare className="h-5 w-5" />
              </EmptyMedia>
              <EmptyHeader>
                <EmptyTitle>No updates yet</EmptyTitle>
                <EmptyDescription>Updates from your projects will appear here</EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
