'use client'

import { use } from 'react'
import Link from 'next/link'
import useSWR from 'swr'
import { ArrowLeft, Calendar } from 'lucide-react'
import { api, Project, ProjectUpdate, User } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Skeleton } from '@/components/ui/skeleton'
import { StatusBadge } from '@/components/projects/status-badge'
import { UpdatesTab } from '@/components/projects/updates-tab'
import { MembersTab } from '@/components/projects/members-tab'
import { formatDate } from '@/lib/date-utils'

interface ProjectDetailPageProps {
  params: Promise<{ id: string }>
}

function ProjectHeaderSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-4 w-96" />
      <div className="flex items-center gap-4">
        <Skeleton className="h-5 w-24 rounded-full" />
        <Skeleton className="h-4 w-32" />
      </div>
    </div>
  )
}

export default function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { id } = use(params)

  const { data: project, isLoading: projectLoading } = useSWR<Project>(
    `project-${id}`,
    () => api.getProject(id)
  )

  const { data: updates, isLoading: updatesLoading, mutate: mutateUpdates } = useSWR<ProjectUpdate[]>(
    `project-${id}-updates`,
    () => api.getProjectUpdates(id)
  )

  const { data: members, isLoading: membersLoading, mutate: mutateMembers } = useSWR<User[]>(
    `project-${id}-members`,
    () => api.getProjectMembers(id)
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/projects">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <span className="text-sm text-muted-foreground">Back to projects</span>
      </div>

      {projectLoading ? (
        <ProjectHeaderSkeleton />
      ) : project ? (
        <div className="space-y-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <h1 className="text-2xl font-bold tracking-tight">
                {project.name}
              </h1>
              {project.description && (
                <p className="text-muted-foreground">{project.description}</p>
              )}
            </div>
            <StatusBadge status={project.status} className="self-start" />
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>Created {formatDate(project.createdAt)}</span>
          </div>
        </div>
      ) : (
        <div className="text-center py-8">
          <p className="text-muted-foreground">Project not found</p>
        </div>
      )}

      <Tabs defaultValue="updates" className="w-full">
        <TabsList>
          <TabsTrigger value="updates">Updates</TabsTrigger>
          <TabsTrigger value="members">Members</TabsTrigger>
        </TabsList>

        <TabsContent value="updates" className="mt-6">
          <UpdatesTab
            projectId={id}
            updates={updates ?? []}
            isLoading={updatesLoading}
            onUpdateAdded={() => mutateUpdates()}
          />
        </TabsContent>

        <TabsContent value="members" className="mt-6">
          <MembersTab
            projectId={id}
            members={members ?? []}
            isLoading={membersLoading}
            onMembersChanged={() => mutateMembers()}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
