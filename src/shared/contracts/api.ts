import type {
  AppConfig,
  AppConfigInput,
  BugChanges,
  BugCreateRequest,
  BugDraft,
  BugImageInput,
  BugLink,
  BugNote,
  CopyIssueRequest,
  GitHubBranch,
  GitHubRepository,
  GitLabBranch,
  GitLabProject,
  IssueCopyData,
  IssueSearchResult,
  NotificationItem,
  NotificationPayload,
  Result,
  SaveConfigResult,
  Task,
  TaskChanges,
  TaskCreateRequest,
  TaskIncidence,
  TaskIncidenceChanges,
  TaskIncidenceCreateRequest,
  TaskState,
  UpdaterCheckResult,
  UpdaterStatus,
} from './ipc'

/** Bridge exposed to the main renderer window. */
export interface DesTajoApi {
  getVersion(): Promise<string>
  getConfig(): Promise<AppConfig | null>
  saveConfig(config: AppConfigInput): Promise<SaveConfigResult | Result<never>>
  testConnection(config: AppConfigInput): Promise<Result<{ displayName: string; accountId: string }>>
  testGitlabConnection(config: AppConfigInput): Promise<Result<{ displayName: string }>>
  testGithubConnection(config: AppConfigInput): Promise<Result<{ displayName: string }>>
  getNotifications(config: AppConfigInput): Promise<Result<{ notifications: NotificationItem[] }>>
  getGitlabProjects(
    config: AppConfigInput,
    search: string
  ): Promise<Result<{ projects: GitLabProject[]; truncated: boolean }>>
  getGitlabBranches(
    config: AppConfigInput,
    projectId: string,
    search: string
  ): Promise<Result<{ branches: GitLabBranch[]; truncated: boolean }>>
  getGithubRepos(
    config: AppConfigInput,
    search: string
  ): Promise<Result<{ repos: GitHubRepository[]; truncated: boolean }>>
  getGithubBranches(
    config: AppConfigInput,
    repo: string,
    search: string
  ): Promise<Result<{ branches: GitHubBranch[]; truncated: boolean }>>
  searchIssues(
    config: AppConfigInput,
    query: string
  ): Promise<Result<{ results: IssueSearchResult[]; error?: string }>>
  getIssueCopyData(config: AppConfigInput, issueKey: string): Promise<Result<IssueCopyData>>
  copyIssue(
    config: AppConfigInput,
    payload: CopyIssueRequest
  ): Promise<Result<{ sections: number; comments: number; attachments: number; downloaded: number; failed: number; chars: number; folder: string }>>
  openExternal(url: string): Promise<boolean>
  notify(payload: NotificationPayload): Promise<boolean>

  listBugs(): Promise<Result<{ items: BugNote[] }>>
  createBug(payload: BugCreateRequest): Promise<Result<{ item: BugNote; failed: number }>>
  updateBug(id: string, changes: BugChanges): Promise<Result<{ item: BugNote }>>
  deleteBug(id: string): Promise<Result<never>>
  addBugImage(id: string, image: BugImageInput): Promise<Result<{ item: BugNote }>>
  readBugImage(id: string, filename: string): Promise<Result<{ dataUrl: string }>>
  deleteBugImage(id: string, filename: string): Promise<Result<{ item: BugNote }>>
  getBugMarkdown(id: string): Promise<Result<{ markdown: string }>>
  copyBugMarkdown(id: string): Promise<Result<{ chars: number }>>
  copyBugImagePaths(id: string): Promise<Result<{ count: number }>>
  openBugFolder(id: string): Promise<Result<never>>
  openBugCapture(): Promise<Result<never>>
  closeBugCapture(): Promise<Result<never>>
  getBugContext(): Promise<Result<{ issueKey: string; clipboardUrl: string }>>
  getBugDraft(): Promise<Result<{ draft: BugDraft | null }>>
  saveBugDraft(draft: BugDraft): Promise<Result<{ saved: boolean }>>
  clearBugDraft(): Promise<Result<never>>

  // Tasks
  listTasks(): Promise<Result<{ items: Task[] }>>
  createTask(payload: TaskCreateRequest): Promise<Result<{ item: Task }>>
  updateTask(id: string, changes: TaskChanges): Promise<Result<{ item: Task }>>
  deleteTask(id: string): Promise<Result<never>>

  // Task incidences
  listTaskIncidences(taskId: string): Promise<Result<{ items: TaskIncidence[] }>>
  createTaskIncidence(
    payload: TaskIncidenceCreateRequest
  ): Promise<Result<{ item: TaskIncidence; failed: number }>>
  updateTaskIncidence(
    id: string,
    changes: TaskIncidenceChanges
  ): Promise<Result<{ item: TaskIncidence }>>
  deleteTaskIncidence(id: string): Promise<Result<never>>
  addTaskIncidenceImage(id: string, image: BugImageInput): Promise<Result<{ item: TaskIncidence }>>
  readTaskIncidenceImage(
    id: string,
    filename: string
  ): Promise<Result<{ dataUrl: string }>>
  deleteTaskIncidenceImage(
    id: string,
    filename: string
  ): Promise<Result<{ item: TaskIncidence }>>
  getTaskIncidenceMarkdown(id: string): Promise<Result<{ markdown: string }>>
  copyTaskIncidenceMarkdown(id: string): Promise<Result<{ chars: number }>>
  openTaskCapture(): Promise<Result<never>>
  closeTaskCapture(): Promise<Result<never>>

  writeClipboard(text: string): Promise<boolean>
  readClipboard(): Promise<string>

  checkForUpdates(): Promise<UpdaterCheckResult>
  onUpdaterStatus(callback: (status: UpdaterStatus) => void): () => void
  onSearchToggle(callback: () => void): () => void
  onTaskCapture(callback: () => void): () => void
}

/** Minimal bridge exposed to the standalone capture window. */
export interface CaptureApi {
  createBug(payload: BugCreateRequest): Promise<Result<{ item: BugNote; failed: number }>>
  getBugContext(): Promise<Result<{ issueKey: string; clipboardUrl: string }>>
  getBugDraft(): Promise<Result<{ draft: BugDraft | null }>>
  getConfig(): Promise<AppConfig | null>
  saveBugDraft(draft: BugDraft): Promise<Result<{ saved: boolean }>>
  clearBugDraft(): Promise<Result<never>>
  closeBugCapture(): Promise<Result<never>>
  onShown(handler: () => void): () => void
}
