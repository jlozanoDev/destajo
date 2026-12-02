import { contextBridge, ipcRenderer } from 'electron'
import type { DesTajoApi } from '../shared/contracts/api'
import type { IpcChannelMap, IpcRequest, IpcResponse, UpdaterStatus } from '../shared/contracts/ipc'

type InvokeArgs<C extends keyof IpcChannelMap> = IpcRequest<C> extends void
  ? []
  : [payload: IpcRequest<C>]

function invoke<C extends keyof IpcChannelMap>(
  channel: C,
  ...args: InvokeArgs<C>
): Promise<IpcResponse<C>> {
  return ipcRenderer.invoke(channel, ...(args as unknown[])) as Promise<IpcResponse<C>>
}

const api: DesTajoApi = {
  getVersion: () => invoke('app:version'),
  getConfig: () => invoke('config:get'),
  saveConfig: (config) => invoke('config:save', config),
  testConnection: (config) => invoke('jira:test', config),
  testGitlabConnection: (config) => invoke('gitlab:test', { config }),
  testGithubConnection: (config) => invoke('github:test', { config }),
  getNotifications: (config) => invoke('jira:notifications', config),
  getGitlabProjects: (config, search) => invoke('gitlab:projects', { config, search }),
  getGitlabBranches: (config, projectId, search) =>
    invoke('gitlab:branches', { config, projectId, search }),
  getGithubRepos: (config, search) => invoke('github:repos', { config, search }),
  getGithubBranches: (config, repo, search) => invoke('github:branches', { config, repo, search }),
  searchIssues: (config, query) => invoke('jira:searchIssues', { config, query }),
  getIssueCopyData: (config, issueKey) => invoke('jira:issueCopyData', { config, issueKey }),
  copyIssue: (config, payload) => invoke('copy:issue', { ...config, ...payload }),
  openExternal: (url) => invoke('shell:openExternal', url),
  notify: (payload) => invoke('notify', payload),

  // Bug inbox
  listBugs: () => invoke('bugs:list'),
  createBug: (payload) => invoke('bugs:create', payload),
  updateBug: (id, changes) => invoke('bugs:update', { id, changes }),
  deleteBug: (id) => invoke('bugs:delete', { id }),
  addBugImage: (id, image) => invoke('bugs:image:add', { id, image }),
  readBugImage: (id, filename) => invoke('bugs:image:read', { id, filename }),
  deleteBugImage: (id, filename) => invoke('bugs:image:delete', { id, filename }),
  getBugMarkdown: (id) => invoke('bugs:markdown', { id }),
  copyBugMarkdown: (id) => invoke('bugs:copyMarkdown', { id }),
  copyBugImagePaths: (id) => invoke('bugs:copyImagePaths', { id }),
  openBugFolder: (id) => invoke('bugs:openFolder', { id }),
  openBugCapture: () => invoke('bugs:openCapture'),
  closeBugCapture: () => invoke('bugs:close'),
  getBugContext: () => invoke('bugs:context'),
  getBugDraft: () => invoke('bugs:draft:get'),
  saveBugDraft: (draft) => invoke('bugs:draft:save', draft),
  clearBugDraft: () => invoke('bugs:draft:clear'),

  // Tasks
  listTasks: () => invoke('tasks:list'),
  createTask: (payload) => invoke('tasks:create', payload),
  updateTask: (id, changes) => invoke('tasks:update', { id, changes }),
  deleteTask: (id) => invoke('tasks:delete', { id }),
  listTaskIncidences: (taskId) => invoke('tasks:incidences:list', { taskId }),
  createTaskIncidence: (payload) => invoke('tasks:incidences:create', payload),
  updateTaskIncidence: (id, changes) =>
    invoke('tasks:incidences:update', { id, changes }),
  deleteTaskIncidence: (id) => invoke('tasks:incidences:delete', { id }),
  addTaskIncidenceImage: (id, image) =>
    invoke('tasks:incidences:image:add', { id, image }),
  readTaskIncidenceImage: (id, filename) =>
    invoke('tasks:incidences:image:read', { id, filename }),
  deleteTaskIncidenceImage: (id, filename) =>
    invoke('tasks:incidences:image:delete', { id, filename }),
  getTaskIncidenceMarkdown: (id) => invoke('tasks:incidences:markdown', { id }),
  copyTaskIncidenceMarkdown: (id) => invoke('tasks:incidences:copyMarkdown', { id }),
  openTaskCapture: () => invoke('tasks:openCapture'),
  closeTaskCapture: () => invoke('tasks:close'),

  writeClipboard: (text) => invoke('clipboard:writeText', text),
  readClipboard: () => invoke('clipboard:readText'),

  // Updater
  checkForUpdates: () => invoke('updater:check'),
  onUpdaterStatus: (callback) => {
    const listener = (_event: unknown, payload: UpdaterStatus): void => callback(payload)
    ipcRenderer.on('updater:status', listener)
    return () => {
      ipcRenderer.removeListener('updater:status', listener)
    }
  },
  onSearchToggle: (callback) => {
    const listener = (): void => callback()
    ipcRenderer.on('search:toggle', listener)
    return () => {
      ipcRenderer.removeListener('search:toggle', listener)
    }
  },
  onTaskCapture: (callback) => {
    const listener = (): void => callback()
    ipcRenderer.on('task:capture', listener)
    return () => {
      ipcRenderer.removeListener('task:capture', listener)
    }
  },
}

contextBridge.exposeInMainWorld('api', api)
