'use client'

import { useState } from 'react'
import { MessageSquare, Send } from 'lucide-react'
import { api, ProjectUpdate } from '@/lib/api'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Skeleton } from '@/components/ui/skeleton'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyMedia } from '@/components/ui/empty'
import { Spinner } from '@/components/ui/spinner'
import { formatDistanceToNow } from '@/lib/date-utils'

interface UpdatesTabProps {
  projectId: string
  updates: ProjectUpdate[]
  isLoading: boolean
  onUpdateAdded: () => void
}

function UpdateComment({ update }: { update: ProjectUpdate }) {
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
      <Avatar className="h-10 w-10 shrink-0">
        <AvatarFallback className="bg-secondary text-secondary-foreground text-xs">
          {getInitials(update.author.name)}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 space-y-1">
        <div className="flex items-center gap-2">
          <span className="font-medium">{update.author.name}</span>
          <span className="text-xs text-muted-foreground">
            {formatDistanceToNow(update.createdAt)}
          </span>
        </div>
        <p className="text-sm text-muted-foreground whitespace-pre-wrap">
          {update.comment}
        </p>
      </div>
    </div>
  )
}

function UpdateSkeleton() {
  return (
    <div className="flex gap-4 py-4">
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
  )
}

export function UpdatesTab({
  projectId,
  updates,
  isLoading,
  onUpdateAdded,
}: UpdatesTabProps) {
  const [comment, setComment] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!comment.trim()) return

    setIsSubmitting(true)
    try {
      await api.createProjectUpdate(projectId, comment.trim())
      toast.success('Update posted successfully')
      setComment('')
      onUpdateAdded()
    } catch {
      toast.error('Failed to post update')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card className="border-border bg-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Add Update</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Textarea
              placeholder="Share a progress update..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
            />
            <div className="flex justify-end">
              <Button type="submit" disabled={isSubmitting || !comment.trim()}>
                {isSubmitting ? (
                  <>
                    <Spinner className="mr-2" />
                    Posting...
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4" />
                    Post Update
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <MessageSquare className="h-4 w-4" />
            Project Timeline
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="divide-y divide-border">
              {[1, 2, 3].map((i) => (
                <UpdateSkeleton key={i} />
              ))}
            </div>
          ) : updates.length > 0 ? (
            <div className="divide-y divide-border">
              {updates.map((update) => (
                <UpdateComment key={update.id} update={update} />
              ))}
            </div>
          ) : (
            <Empty>
              <EmptyMedia variant="icon">
                <MessageSquare className="h-5 w-5" />
              </EmptyMedia>
              <EmptyHeader>
                <EmptyTitle>No updates yet</EmptyTitle>
                <EmptyDescription>Be the first to share a progress update</EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
