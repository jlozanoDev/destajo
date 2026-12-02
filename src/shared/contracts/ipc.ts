/**
 * Shared, typed IPC contracts.
 *
 * This module is the single source of truth for every channel exposed to a
 * renderer. It must stay free of Electron, Node.js and DOM imports so the main
 * process, the preload bridges and the renderers can all depend on it.
 */

export type Result<T> = ({ ok: true } & T) | { ok: false; error: string }

export interface AppConfig {
  baseUrl: string
  email: string
  apiToken: string
  updateUrl: string
  gitlabUrl: string
  gitlabToken: string
  githubUrl: string
  githubToken: string
  bugHotkey: string
  bugStartAtLogin: boolean
  taskHotkey: string
  taskShortcutActive: boolean
  bugShortcutActive: boolean
  theme: 'light' | 'dark'
}

export type AppConfigInput = Partial<Omit<AppConfig, 'bugShortcutActive'>>

export interface SaveConfigResult {
  ok: true
  hotkeyError?: string
}

export interface NotificationItem {
  id: string
  subject: string
  issueKey: string
  textBody: string
  author: string
  created: string
  reason: string
  read: boolean
  webUrl: string
}

export interface GitLabProject {
  id: string | number
  name: string
  pathWithNamespace: string
  webUrl: string
}

export interface GitLabBranch {
  name: string
}

export interface GitHubRepository {
  id: string | number
  name: string
  fullName: string
  owner: string
  defaultBranch: string
  htmlUrl: string
}

export interface GitHubBranch {
  name: string
}

export interface IssueSearchResult {
  key: string
  summary: string
  status: string
  issuetype: string
  updated: string | null
  webUrl: string
}

export interface CopyIssueSummary {
  key: string
  summary: string
  url: string
}

export interface CopySectionPreview {
  id: string
  label: string
  kind: string
  empty: boolean
  preview: string
}

export interface CopyCommentPreview {
  id: string
  author: string
  created: string
  preview: string
}

export interface CopyAttachmentPreview {
  filename: string
  size: number
}

export interface IssueCopyData {
  issue: CopyIssueSummary
  sections: CopySectionPreview[]
  comments: CopyCommentPreview[]
  attachments: CopyAttachmentPreview[]
}

export interface GitLabSelection {
  projectId: string
  projectName: string
  sourceBranch: string
  targetBranch: string
}

export interface GitHubSelection {
  owner: string
  repo: string
  fullName: string
  sourceBranch: string
  targetBranch: string
}

export interface CopyIssueRequest {
  issueKey: string
  sections: string[]
  comments: string[]
  includeMr: boolean
  provider?: 'gitlab' | 'github'
  gitlab?: Partial<GitLabSelection>
  github?: Partial<GitHubSelection>
}

export interface CopyIssueResult {
  sections: number
  comments: number
  attachments: number
  downloaded: number
  failed: number
  chars: number
  folder: string
}

export type BugState = 'new' | 'created' | 'archived'
export type BugLinkKind = 'slack' | 'jira' | 'web' | 'otro'

export type TaskIncidenceCodeType = 'plain' | 'trace' | 'php' | 'js'

export interface BugLink {
  url: string
  kind: BugLinkKind
}

export interface BugNote {
  id: string
  title: string
  details: string
  links: BugLink[]
  issueKey: string
  images: string[]
  state: BugState
  jiraKey: string
  createdAt: string
  updatedAt: string
  createdJiraAt: string | null
}

export interface BugDraft {
  title: string
  details: string
  links: BugLink[]
  issueKey: string
}

export interface BugImageInput {
  type: string
  bytes: ArrayBuffer
}

export interface BugCreateRequest {
  title: string
  details?: string
  links?: Array<BugLink | string>
  issueKey?: string
  images?: BugImageInput[]
}

export interface BugChanges {
  title?: string
  details?: string
  links?: Array<BugLink | string>
  issueKey?: string
  state?: BugState
  jiraKey?: string
}

export type TaskState = 'active' | 'archived'

export interface Task {
  id: string
  title: string
  state: TaskState
  description?: string
  priority?: 'low' | 'medium' | 'high'
  dueDate?: string
  assignee?: string
  labels?: string[]
  notes?: string
  incidenceCount?: number
  doneIncidenceCount?: number
  createdAt: string
  updatedAt: string
}

export interface TaskIncidence {
  id: string
  taskId: string
  title: string
  details: string
  code?: string
  codeType?: TaskIncidenceCodeType
  done: boolean
  links: BugLink[]
  images: string[]
  createdAt: string
  updatedAt: string
}

export interface TaskCreateRequest {
  title: string
}

export interface TaskChanges {
  title?: string
  state?: TaskState
  description?: string
  priority?: 'low' | 'medium' | 'high'
  dueDate?: string
  assignee?: string
  labels?: string[]
  notes?: string
}

export interface TaskIncidenceCreateRequest {
  taskId: string
  title: string
  details?: string
  code?: string
  codeType?: TaskIncidenceCodeType
  links?: Array<BugLink | string>
  images?: BugImageInput[]
}

export interface TaskIncidenceChanges {
  title?: string
  details?: string
  code?: string
  codeType?: TaskIncidenceCodeType
  links?: Array<BugLink | string>
  done?: boolean
}

export interface UpdaterStatus {
  phase: 'available' | 'progress' | 'downloaded' | 'error'
  version?: string
  percent?: number
  transferred?: number
  total?: number
  bytesPerSecond?: number
  error?: string
}

export interface UpdaterCheckResult {
  updateInfo: { version: string } | null
  message?: string
  error?: string
}

export interface NotificationPayload {
  title?: string
  body?: string
  url?: string
}

/**
 * Request and response types for every invoke channel.
 * `void` means the channel does not accept a payload.
 */
export interface IpcChannelMap {
  'app:version': { request: void; response: string }
  'config:get': { request: void; response: AppConfig | null }
  'config:save': { request: AppConfigInput; response: SaveConfigResult | Result<never> }
  'gitlab:test': { request: { config: AppConfigInput }; response: Result<{ displayName: string }> }
  'github:test': { request: { config: AppConfigInput }; response: Result<{ displayName: string }> }
  'jira:test': { request: AppConfigInput; response: Result<{ displayName: string; accountId: string }> }
  'jira:notifications': {
    request: AppConfigInput
    response: Result<{ notifications: NotificationItem[] }>
  }
  'gitlab:projects': {
    request: { config: AppConfigInput; search: string }
    response: Result<{ projects: GitLabProject[]; truncated: boolean }>
  }
  'gitlab:branches': {
    request: { config: AppConfigInput; projectId: string; search: string }
    response: Result<{ branches: GitLabBranch[]; truncated: boolean }>
  }
  'github:repos': {
    request: { config: AppConfigInput; search: string }
    response: Result<{ repos: GitHubRepository[]; truncated: boolean }>
  }
  'github:branches': {
    request: { config: AppConfigInput; repo: string; search: string }
    response: Result<{ branches: GitHubBranch[]; truncated: boolean }>
  }
  'jira:searchIssues': {
    request: { config: AppConfigInput; query: string }
    response: Result<{ results: IssueSearchResult[]; error?: string }>
  }
  'jira:issueCopyData': {
    request: { config: AppConfigInput; issueKey: string }
    response: Result<IssueCopyData>
  }
  'copy:issue': {
    request: AppConfigInput & CopyIssueRequest
    response: Result<CopyIssueResult>
  }
  'bugs:list': { request: void; response: Result<{ items: BugNote[] }> }
  'bugs:create': { request: BugCreateRequest; response: Result<{ item: BugNote; failed: number }> }
  'bugs:update': { request: { id: string; changes: BugChanges }; response: Result<{ item: BugNote }> }
  'bugs:delete': { request: { id: string }; response: Result<never> }
  'bugs:image:add': {
    request: { id: string; image: BugImageInput }
    response: Result<{ item: BugNote }>
  }
  'bugs:image:read': { request: { id: string; filename: string }; response: Result<{ dataUrl: string }> }
  'bugs:image:delete': {
    request: { id: string; filename: string }
    response: Result<{ item: BugNote }>
  }
  'bugs:markdown': { request: { id: string }; response: Result<{ markdown: string }> }
  'bugs:copyMarkdown': { request: { id: string }; response: Result<{ chars: number }> }
  'bugs:copyImagePaths': { request: { id: string }; response: Result<{ count: number }> }
  'bugs:openFolder': { request: { id: string }; response: Result<never> }
  'bugs:openCapture': { request: void; response: Result<never> }
  'bugs:close': { request: void; response: Result<never> }
  'bugs:context': { request: void; response: Result<{ issueKey: string; clipboardUrl: string }> }
  'bugs:draft:get': { request: void; response: Result<{ draft: BugDraft | null }> }
  'bugs:draft:save': { request: BugDraft; response: Result<{ saved: boolean }> }
  'bugs:draft:clear': { request: void; response: Result<never> }
  'tasks:list': { request: void; response: Result<{ items: Task[] }> }
  'tasks:create': { request: TaskCreateRequest; response: Result<{ item: Task }> }
  'tasks:update': {
    request: { id: string; changes: TaskChanges }
    response: Result<{ item: Task }>
  }
  'tasks:delete': { request: { id: string }; response: Result<never> }
  'tasks:incidences:list': {
    request: { taskId: string }
    response: Result<{ items: TaskIncidence[] }>
  }
  'tasks:incidences:create': {
    request: TaskIncidenceCreateRequest
    response: Result<{ item: TaskIncidence; failed: number }>
  }
  'tasks:incidences:update': {
    request: { id: string; changes: TaskIncidenceChanges }
    response: Result<{ item: TaskIncidence }>
  }
  'tasks:incidences:delete': {
    request: { id: string }
    response: Result<never>
  }
  'tasks:incidences:image:add': {
    request: { id: string; image: BugImageInput }
    response: Result<{ item: TaskIncidence }>
  }
  'tasks:incidences:image:read': {
    request: { id: string; filename: string }
    response: Result<{ dataUrl: string }>
  }
  'tasks:incidences:image:delete': {
    request: { id: string; filename: string }
    response: Result<{ item: TaskIncidence }>
  }
  'tasks:incidences:markdown': {
    request: { id: string }
    response: Result<{ markdown: string }>
  }
  'tasks:incidences:copyMarkdown': {
    request: { id: string }
    response: Result<{ chars: number }>
  }
  'tasks:openCapture': { request: void; response: Result<never> }
  'tasks:close': { request: void; response: Result<never> }
  'clipboard:writeText': { request: string; response: boolean }
  'clipboard:readText': { request: void; response: string }
  'shell:openExternal': { request: string; response: boolean }
  notify: { request: NotificationPayload; response: boolean }
  'updater:check': { request: void; response: UpdaterCheckResult }
}

export type IpcChannel = keyof IpcChannelMap
export type IpcRequest<C extends IpcChannel> = IpcChannelMap[C]['request']
export type IpcResponse<C extends IpcChannel> = IpcChannelMap[C]['response']

/** Channels pushed from the main process to a renderer. */
export interface IpcPushChannelMap {
  'updater:status': UpdaterStatus
  'capture:shown': void
  'search:toggle': void
  'task:capture': void
}

export type IpcPushChannel = keyof IpcPushChannelMap
export type IpcPushPayload<C extends IpcPushChannel> = IpcPushChannelMap[C]
