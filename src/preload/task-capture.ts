import { contextBridge, ipcRenderer } from 'electron'
import type {
  IpcChannelMap,
  IpcRequest,
  IpcResponse,
  BugImageInput,
  Task,
  TaskCreateRequest,
  TaskIncidenceCreateRequest,
  TaskIncidenceChanges,
} from '../shared/contracts/ipc'

type InvokeArgs<C extends keyof IpcChannelMap> = IpcRequest<C> extends void
  ? []
  : [payload: IpcRequest<C>]

function invoke<C extends keyof IpcChannelMap>(
  channel: C,
  ...args: InvokeArgs<C>
): Promise<IpcResponse<C>> {
  return ipcRenderer.invoke(channel, ...(args as unknown[])) as Promise<IpcResponse<C>>
}

// The task capture window keeps a minimal surface: it lets the user pick or
// create a task, then capture task-incidences linked to it.
const api = {
  listTasks: () => invoke('tasks:list'),
  createTask: (payload: TaskCreateRequest) => invoke('tasks:create', payload),
  listTaskIncidences: (taskId: string) => invoke('tasks:incidences:list', { taskId }),
  createTaskIncidence: (payload: TaskIncidenceCreateRequest) =>
    invoke('tasks:incidences:create', payload),
  updateTaskIncidence: (id: string, changes: TaskIncidenceChanges) =>
    invoke('tasks:incidences:update', { id, changes }),
  deleteTaskIncidence: (id: string) => invoke('tasks:incidences:delete', { id }),
  addTaskIncidenceImage: (id: string, image: BugImageInput) =>
    invoke('tasks:incidences:image:add', { id, image }),
  readTaskIncidenceImage: (id: string, filename: string) =>
    invoke('tasks:incidences:image:read', { id, filename }),
  deleteTaskIncidenceImage: (id: string, filename: string) =>
    invoke('tasks:incidences:image:delete', { id, filename }),
  getTaskIncidenceMarkdown: (id: string) => invoke('tasks:incidences:markdown', { id }),
  copyTaskIncidenceMarkdown: (id: string) => invoke('tasks:incidences:copyMarkdown', { id }),
  closeTaskCapture: () => invoke('tasks:close'),
  readClipboard: () => invoke('clipboard:readText'),
  getConfig: () => invoke('config:get'),
  onShown: (handler: () => void) => {
    const listener = (): void => handler()
    ipcRenderer.on('task-capture:shown', listener)
    return () => {
      ipcRenderer.removeListener('task-capture:shown', listener)
    }
  },
}

contextBridge.exposeInMainWorld('api', api)
