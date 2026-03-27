import {
  mockUsers,
  mockProjects,
  mockUpdates,
  mockProjectMembers,
  mockCredentials,
} from './mock-data'

// Set to true to use mock data instead of real API
const USE_MOCK = true

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'

export interface User {
  id: string
  name: string
  email: string
  role: 'ADMIN' | 'COLLABORATOR'
  createdAt: string
}

export interface Project {
  id: string
  name: string
  description: string
  status: 'PENDING' | 'IN_PROGRESS' | 'ON_HOLD' | 'COMPLETED' | 'CANCELLED'
  createdAt: string
  updatedAt: string
  members?: User[]
  membersCount?: number
}

export interface ProjectUpdate {
  id: string
  comment: string
  author: User
  createdAt: string
  projectId: string
}

export interface AuthResponse {
  token: string
  user: User
}

export interface ApiError {
  message: string
  status: number
}

// Local storage keys for mock data persistence
const STORAGE_KEYS = {
  users: 'mock_users',
  projects: 'mock_projects',
  updates: 'mock_updates',
  members: 'mock_project_members',
  currentUser: 'mock_current_user',
}

// Helper to simulate network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

// Mock data store (persisted in localStorage)
class MockStore {
  private getItem<T>(key: string, defaultValue: T): T {
    if (typeof window === 'undefined') return defaultValue
    const stored = localStorage.getItem(key)
    if (!stored) {
      localStorage.setItem(key, JSON.stringify(defaultValue))
      return defaultValue
    }
    return JSON.parse(stored)
  }

  private setItem<T>(key: string, value: T): void {
    if (typeof window === 'undefined') return
    localStorage.setItem(key, JSON.stringify(value))
  }

  get users(): User[] {
    return this.getItem(STORAGE_KEYS.users, mockUsers)
  }
  set users(value: User[]) {
    this.setItem(STORAGE_KEYS.users, value)
  }

  get projects(): Project[] {
    return this.getItem(STORAGE_KEYS.projects, mockProjects)
  }
  set projects(value: Project[]) {
    this.setItem(STORAGE_KEYS.projects, value)
  }

  get updates(): ProjectUpdate[] {
    return this.getItem(STORAGE_KEYS.updates, mockUpdates)
  }
  set updates(value: ProjectUpdate[]) {
    this.setItem(STORAGE_KEYS.updates, value)
  }

  get projectMembers(): Record<string, string[]> {
    return this.getItem(STORAGE_KEYS.members, mockProjectMembers)
  }
  set projectMembers(value: Record<string, string[]>) {
    this.setItem(STORAGE_KEYS.members, value)
  }

  get currentUser(): User | null {
    return this.getItem<User | null>(STORAGE_KEYS.currentUser, null)
  }
  set currentUser(value: User | null) {
    this.setItem(STORAGE_KEYS.currentUser, value)
  }
}

const store = new MockStore()

class ApiClient {
  private baseUrl: string

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl
  }

  private getToken(): string | null {
    if (typeof window === 'undefined') return null
    return localStorage.getItem('auth_token')
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getToken()
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    }

    if (token) {
      ;(headers as Record<string, string>)['Authorization'] = `Bearer ${token}`
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers,
    })

    if (!response.ok) {
      const error: ApiError = {
        message: 'An error occurred',
        status: response.status,
      }
      
      try {
        const data = await response.json()
        error.message = data.message || error.message
      } catch {
        // ignore json parse errors
      }

      if (response.status === 401) {
        localStorage.removeItem('auth_token')
        window.location.href = '/login'
      }

      throw error
    }

    return response.json()
  }

  // Auth
  async login(email: string, password: string): Promise<AuthResponse> {
    if (USE_MOCK) {
      await delay(500)
      const validPassword = mockCredentials[email]
      if (!validPassword || validPassword !== password) {
        throw { message: 'Invalid email or password', status: 401 } as ApiError
      }
      const user = store.users.find(u => u.email === email)
      if (!user) {
        throw { message: 'User not found', status: 404 } as ApiError
      }
      const token = btoa(JSON.stringify({ id: user.id, email: user.email }))
      localStorage.setItem('auth_token', token)
      store.currentUser = user
      return { token, user }
    }

    const response = await this.request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
    localStorage.setItem('auth_token', response.token)
    return response
  }

  async register(data: { name: string; email: string; password: string; role: 'ADMIN' | 'COLLABORATOR' }): Promise<User> {
    if (USE_MOCK) {
      await delay(300)
      const newUser: User = {
        id: String(store.users.length + 1),
        name: data.name,
        email: data.email,
        role: data.role,
        createdAt: new Date().toISOString(),
      }
      store.users = [...store.users, newUser]
      return newUser
    }

    return this.request<User>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async getMe(): Promise<User> {
    if (USE_MOCK) {
      await delay(200)
      const user = store.currentUser
      if (!user) {
        throw { message: 'Not authenticated', status: 401 } as ApiError
      }
      return user
    }
    return this.request<User>('/auth/me')
  }

  logout(): void {
    localStorage.removeItem('auth_token')
    if (USE_MOCK) {
      store.currentUser = null
    }
    window.location.href = '/login'
  }

  // Users
  async getUsers(): Promise<User[]> {
    if (USE_MOCK) {
      await delay(300)
      return store.users
    }
    return this.request<User[]>('/users')
  }

  async getUser(id: string): Promise<User> {
    if (USE_MOCK) {
      await delay(200)
      const user = store.users.find(u => u.id === id)
      if (!user) throw { message: 'User not found', status: 404 } as ApiError
      return user
    }
    return this.request<User>(`/users/${id}`)
  }

  async createUser(data: { name: string; email: string; password: string; role: 'ADMIN' | 'COLLABORATOR' }): Promise<User> {
    if (USE_MOCK) {
      await delay(300)
      const existing = store.users.find(u => u.email === data.email)
      if (existing) {
        throw { message: 'Email already exists', status: 400 } as ApiError
      }
      const newUser: User = {
        id: String(Date.now()),
        name: data.name,
        email: data.email,
        role: data.role,
        createdAt: new Date().toISOString(),
      }
      store.users = [...store.users, newUser]
      return newUser
    }
    return this.request<User>('/users', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateUser(id: string, data: Partial<User>): Promise<User> {
    if (USE_MOCK) {
      await delay(300)
      const users = store.users
      const index = users.findIndex(u => u.id === id)
      if (index === -1) throw { message: 'User not found', status: 404 } as ApiError
      const updated = { ...users[index], ...data }
      users[index] = updated
      store.users = users
      return updated
    }
    return this.request<User>(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  async deleteUser(id: string): Promise<void> {
    if (USE_MOCK) {
      await delay(300)
      store.users = store.users.filter(u => u.id !== id)
      return
    }
    return this.request<void>(`/users/${id}`, {
      method: 'DELETE',
    })
  }

  // Projects
  async getProjects(): Promise<Project[]> {
    if (USE_MOCK) {
      await delay(300)
      return store.projects.map(p => ({
        ...p,
        membersCount: (store.projectMembers[p.id] || []).length,
      }))
    }
    return this.request<Project[]>('/projects')
  }

  async getProject(id: string): Promise<Project> {
    if (USE_MOCK) {
      await delay(200)
      const project = store.projects.find(p => p.id === id)
      if (!project) throw { message: 'Project not found', status: 404 } as ApiError
      return {
        ...project,
        membersCount: (store.projectMembers[id] || []).length,
      }
    }
    return this.request<Project>(`/projects/${id}`)
  }

  async createProject(data: { name: string; description: string; status: Project['status'] }): Promise<Project> {
    if (USE_MOCK) {
      await delay(300)
      const newProject: Project = {
        id: String(Date.now()),
        name: data.name,
        description: data.description,
        status: data.status,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        membersCount: 0,
      }
      store.projects = [...store.projects, newProject]
      store.projectMembers = { ...store.projectMembers, [newProject.id]: [] }
      return newProject
    }
    return this.request<Project>('/projects', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateProject(id: string, data: Partial<Project>): Promise<Project> {
    if (USE_MOCK) {
      await delay(300)
      const projects = store.projects
      const index = projects.findIndex(p => p.id === id)
      if (index === -1) throw { message: 'Project not found', status: 404 } as ApiError
      const updated = { ...projects[index], ...data, updatedAt: new Date().toISOString() }
      projects[index] = updated
      store.projects = projects
      return updated
    }
    return this.request<Project>(`/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  async deleteProject(id: string): Promise<void> {
    if (USE_MOCK) {
      await delay(300)
      store.projects = store.projects.filter(p => p.id !== id)
      const members = store.projectMembers
      delete members[id]
      store.projectMembers = members
      store.updates = store.updates.filter(u => u.projectId !== id)
      return
    }
    return this.request<void>(`/projects/${id}`, {
      method: 'DELETE',
    })
  }

  // Project Updates
  async getProjectUpdates(projectId: string): Promise<ProjectUpdate[]> {
    if (USE_MOCK) {
      await delay(200)
      return store.updates
        .filter(u => u.projectId === projectId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    }
    return this.request<ProjectUpdate[]>(`/projects/${projectId}/updates`)
  }

  async createProjectUpdate(projectId: string, comment: string): Promise<ProjectUpdate> {
    if (USE_MOCK) {
      await delay(300)
      const currentUser = store.currentUser
      if (!currentUser) throw { message: 'Not authenticated', status: 401 } as ApiError
      const newUpdate: ProjectUpdate = {
        id: String(Date.now()),
        comment,
        author: currentUser,
        createdAt: new Date().toISOString(),
        projectId,
      }
      store.updates = [newUpdate, ...store.updates]
      return newUpdate
    }
    return this.request<ProjectUpdate>(`/projects/${projectId}/updates`, {
      method: 'POST',
      body: JSON.stringify({ comment }),
    })
  }

  // Project Members
  async getProjectMembers(projectId: string): Promise<User[]> {
    if (USE_MOCK) {
      await delay(200)
      const memberIds = store.projectMembers[projectId] || []
      return store.users.filter(u => memberIds.includes(u.id))
    }
    return this.request<User[]>(`/projects/${projectId}/members`)
  }

  async addProjectMember(projectId: string, userId: string): Promise<void> {
    if (USE_MOCK) {
      await delay(300)
      const members = store.projectMembers
      if (!members[projectId]) members[projectId] = []
      if (!members[projectId].includes(userId)) {
        members[projectId].push(userId)
        store.projectMembers = members
      }
      return
    }
    return this.request<void>(`/projects/${projectId}/members`, {
      method: 'POST',
      body: JSON.stringify({ userId }),
    })
  }

  async removeProjectMember(projectId: string, userId: string): Promise<void> {
    if (USE_MOCK) {
      await delay(300)
      const members = store.projectMembers
      if (members[projectId]) {
        members[projectId] = members[projectId].filter(id => id !== userId)
        store.projectMembers = members
      }
      return
    }
    return this.request<void>(`/projects/${projectId}/members/${userId}`, {
      method: 'DELETE',
    })
  }

  // Dashboard stats
  async getDashboardStats(): Promise<{
    totalProjects: number
    projectsInProgress: number
    projectsCompleted: number
    recentUpdates: (ProjectUpdate & { projectName?: string })[]
  }> {
    if (USE_MOCK) {
      await delay(300)
      const projects = store.projects
      const updates = store.updates
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5)
        .map(u => ({
          ...u,
          projectName: projects.find(p => p.id === u.projectId)?.name,
        }))
      return {
        totalProjects: projects.length,
        projectsInProgress: projects.filter(p => p.status === 'IN_PROGRESS').length,
        projectsCompleted: projects.filter(p => p.status === 'COMPLETED').length,
        recentUpdates: updates,
      }
    }
    return this.request('/dashboard/stats')
  }
}

export const api = new ApiClient(API_BASE_URL)
