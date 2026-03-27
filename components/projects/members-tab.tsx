'use client'

import { useState } from 'react'
import { Users, UserPlus, Trash2, Mail } from 'lucide-react'
import useSWR from 'swr'
import { api, User } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyMedia, EmptyContent } from '@/components/ui/empty'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Spinner } from '@/components/ui/spinner'

interface MembersTabProps {
  projectId: string
  members: User[]
  isLoading: boolean
  onMembersChanged: () => void
}

function MemberCard({
  member,
  onRemove,
  isAdmin,
}: {
  member: User
  onRemove: () => void
  isAdmin: boolean
}) {
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <div className="flex items-center justify-between py-3">
      <div className="flex items-center gap-3">
        <Avatar className="h-10 w-10">
          <AvatarFallback className="bg-secondary text-secondary-foreground text-xs">
            {getInitials(member.name)}
          </AvatarFallback>
        </Avatar>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-medium">{member.name}</span>
            <Badge
              variant={member.role === 'ADMIN' ? 'default' : 'secondary'}
              className="text-xs"
            >
              {member.role}
            </Badge>
          </div>
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <Mail className="h-3 w-3" />
            {member.email}
          </div>
        </div>
      </div>
      {isAdmin && (
        <Button
          variant="ghost"
          size="icon"
          onClick={onRemove}
          className="text-muted-foreground hover:text-destructive"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      )}
    </div>
  )
}

function MemberSkeleton() {
  return (
    <div className="flex items-center justify-between py-3">
      <div className="flex items-center gap-3">
        <Skeleton className="h-10 w-10 rounded-full" />
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-16 rounded-full" />
          </div>
          <Skeleton className="h-3 w-40" />
        </div>
      </div>
    </div>
  )
}

export function MembersTab({
  projectId,
  members,
  isLoading,
  onMembersChanged,
}: MembersTabProps) {
  const { isAdmin } = useAuth()
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [selectedUserId, setSelectedUserId] = useState('')
  const [isAdding, setIsAdding] = useState(false)
  const [removingMember, setRemovingMember] = useState<User | null>(null)
  const [isRemoving, setIsRemoving] = useState(false)

  const { data: allUsers } = useSWR<User[]>(
    isAdmin ? 'all-users' : null,
    () => api.getUsers()
  )

  const availableUsers = allUsers?.filter(
    (user) => !members.some((member) => member.id === user.id)
  )

  const handleAddMember = async () => {
    if (!selectedUserId) return

    setIsAdding(true)
    try {
      await api.addProjectMember(projectId, selectedUserId)
      toast.success('Member added successfully')
      setSelectedUserId('')
      setIsAddOpen(false)
      onMembersChanged()
    } catch {
      toast.error('Failed to add member')
    } finally {
      setIsAdding(false)
    }
  }

  const handleRemoveMember = async () => {
    if (!removingMember) return

    setIsRemoving(true)
    try {
      await api.removeProjectMember(projectId, removingMember.id)
      toast.success('Member removed successfully')
      setRemovingMember(null)
      onMembersChanged()
    } catch {
      toast.error('Failed to remove member')
    } finally {
      setIsRemoving(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card className="border-border bg-card">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <Users className="h-4 w-4" />
            Project Members ({members.length})
          </CardTitle>
          {isAdmin && (
            <Button size="sm" onClick={() => setIsAddOpen(true)}>
              <UserPlus className="mr-2 h-4 w-4" />
              Add Member
            </Button>
          )}
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="divide-y divide-border">
              {[1, 2, 3].map((i) => (
                <MemberSkeleton key={i} />
              ))}
            </div>
          ) : members.length > 0 ? (
            <div className="divide-y divide-border">
              {members.map((member) => (
                <MemberCard
                  key={member.id}
                  member={member}
                  isAdmin={isAdmin}
                  onRemove={() => setRemovingMember(member)}
                />
              ))}
            </div>
          ) : (
            <Empty>
              <EmptyMedia variant="icon">
                <Users className="h-5 w-5" />
              </EmptyMedia>
              <EmptyHeader>
                <EmptyTitle>No members yet</EmptyTitle>
                <EmptyDescription>Add team members to collaborate on this project</EmptyDescription>
              </EmptyHeader>
              {isAdmin && (
                <EmptyContent>
                  <Button onClick={() => setIsAddOpen(true)}>
                    <UserPlus className="mr-2 h-4 w-4" />
                    Add Member
                  </Button>
                </EmptyContent>
              )}
            </Empty>
          )}
        </CardContent>
      </Card>

      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Team Member</DialogTitle>
            <DialogDescription>
              Select a user to add to this project
            </DialogDescription>
          </DialogHeader>

          <div className="py-4">
            <Select value={selectedUserId} onValueChange={setSelectedUserId}>
              <SelectTrigger>
                <SelectValue placeholder="Select a user" />
              </SelectTrigger>
              <SelectContent>
                {availableUsers?.map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.name} ({user.email})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {availableUsers?.length === 0 && (
              <p className="mt-2 text-sm text-muted-foreground">
                All users are already members of this project
              </p>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddMember} disabled={!selectedUserId || isAdding}>
              {isAdding ? (
                <>
                  <Spinner className="mr-2" />
                  Adding...
                </>
              ) : (
                'Add Member'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!removingMember} onOpenChange={() => setRemovingMember(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Member</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove {removingMember?.name} from this project?
              They will lose access to project updates and discussions.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRemoveMember}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isRemoving ? (
                <>
                  <Spinner className="mr-2" />
                  Removing...
                </>
              ) : (
                'Remove'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
