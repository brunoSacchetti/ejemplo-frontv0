import type { User, Project, ProjectUpdate } from './api'

// Mock Users
export const mockUsers: User[] = [
  {
    id: '1',
    name: 'Admin User',
    email: 'admin@demo.com',
    role: 'ADMIN',
    createdAt: '2024-01-15T10:00:00Z',
  },
  {
    id: '2',
    name: 'Maria Garcia',
    email: 'maria@demo.com',
    role: 'COLLABORATOR',
    createdAt: '2024-02-10T14:30:00Z',
  },
  {
    id: '3',
    name: 'Carlos Rodriguez',
    email: 'carlos@demo.com',
    role: 'COLLABORATOR',
    createdAt: '2024-02-20T09:15:00Z',
  },
  {
    id: '4',
    name: 'Ana Martinez',
    email: 'ana@demo.com',
    role: 'COLLABORATOR',
    createdAt: '2024-03-05T11:45:00Z',
  },
  {
    id: '5',
    name: 'Luis Fernandez',
    email: 'luis@demo.com',
    role: 'ADMIN',
    createdAt: '2024-03-10T16:20:00Z',
  },
]

// Mock Projects
export const mockProjects: Project[] = [
  {
    id: '1',
    name: 'Website Redesign',
    description: 'Complete overhaul of the company website with new branding and improved UX',
    status: 'IN_PROGRESS',
    createdAt: '2024-01-20T10:00:00Z',
    updatedAt: '2024-03-15T14:30:00Z',
    membersCount: 3,
  },
  {
    id: '2',
    name: 'Mobile App Development',
    description: 'Native iOS and Android app for customer engagement',
    status: 'IN_PROGRESS',
    createdAt: '2024-02-01T09:00:00Z',
    updatedAt: '2024-03-20T11:00:00Z',
    membersCount: 4,
  },
  {
    id: '3',
    name: 'API Integration',
    description: 'Integration with third-party payment and shipping APIs',
    status: 'COMPLETED',
    createdAt: '2024-01-10T08:00:00Z',
    updatedAt: '2024-03-01T16:45:00Z',
    membersCount: 2,
  },
  {
    id: '4',
    name: 'Database Migration',
    description: 'Migrate from PostgreSQL to distributed cloud database',
    status: 'PENDING',
    createdAt: '2024-03-01T10:00:00Z',
    updatedAt: '2024-03-01T10:00:00Z',
    membersCount: 0,
  },
  {
    id: '5',
    name: 'Security Audit',
    description: 'Complete security review and penetration testing',
    status: 'ON_HOLD',
    createdAt: '2024-02-15T14:00:00Z',
    updatedAt: '2024-03-10T09:30:00Z',
    membersCount: 1,
  },
  {
    id: '6',
    name: 'Marketing Campaign Q1',
    description: 'Digital marketing campaign for Q1 product launch',
    status: 'CANCELLED',
    createdAt: '2024-01-05T11:00:00Z',
    updatedAt: '2024-02-20T15:00:00Z',
    membersCount: 2,
  },
]

// Mock Project Members (projectId -> userIds)
export const mockProjectMembers: Record<string, string[]> = {
  '1': ['1', '2', '3'],
  '2': ['1', '2', '4', '5'],
  '3': ['3', '4'],
  '4': [],
  '5': ['5'],
  '6': ['2', '4'],
}

// Mock Updates
export const mockUpdates: ProjectUpdate[] = [
  {
    id: '1',
    comment: 'Completed the homepage wireframes and started working on the design system',
    author: mockUsers[1],
    createdAt: '2024-03-20T10:30:00Z',
    projectId: '1',
  },
  {
    id: '2',
    comment: 'Fixed responsive issues on mobile navigation',
    author: mockUsers[2],
    createdAt: '2024-03-19T15:45:00Z',
    projectId: '1',
  },
  {
    id: '3',
    comment: 'iOS app submitted to App Store for review',
    author: mockUsers[0],
    createdAt: '2024-03-20T09:00:00Z',
    projectId: '2',
  },
  {
    id: '4',
    comment: 'Implemented push notifications for Android',
    author: mockUsers[3],
    createdAt: '2024-03-18T14:20:00Z',
    projectId: '2',
  },
  {
    id: '5',
    comment: 'All payment gateway integrations tested and working',
    author: mockUsers[2],
    createdAt: '2024-03-01T16:00:00Z',
    projectId: '3',
  },
  {
    id: '6',
    comment: 'Project completed and deployed to production',
    author: mockUsers[3],
    createdAt: '2024-03-01T16:45:00Z',
    projectId: '3',
  },
  {
    id: '7',
    comment: 'Initial security scan completed, waiting for team availability',
    author: mockUsers[4],
    createdAt: '2024-03-10T09:30:00Z',
    projectId: '5',
  },
]

// Credentials for login
export const mockCredentials: Record<string, string> = {
  'admin@demo.com': 'admin123',
  'maria@demo.com': 'maria123',
  'carlos@demo.com': 'carlos123',
  'ana@demo.com': 'ana123',
  'luis@demo.com': 'luis123',
}
