import { contextBridge, ipcRenderer } from 'electron'
import type { CaptureApi } from '../shared/contracts/api'
import type { IpcChannelMap, IpcRequest, IpcResponse } from '../shared/contracts/ipc'

type InvokeArgs<C extends keyof IpcChannelMap> = IpcRequest<C> extends void
  ? []
  : [payload: IpcRequest<C>]

function invoke<C extends keyof IpcChannelMap>(
  channel: C,
  ...args: InvokeArgs<C>
): Promise<IpcResponse<C>> {
  return ipcRenderer.invoke(channel, ...(args as unknown[])) as Promise<IpcResponse<C>>
}

// The capture window keeps a minimal surface: it never reaches Jira, GitLab or
// the clipboard directly.
const api: CaptureApi = {
  createBug: (payload) => invoke('bugs:create', payload),
  getBugContext: () => invoke('bugs:context'),
  getBugDraft: () => invoke('bugs:draft:get'),
  saveBugDraft: (draft) => invoke('bugs:draft:save', draft),
  clearBugDraft: () => invoke('bugs:draft:clear'),
  closeBugCapture: () => invoke('bugs:close'),
  getConfig: () => invoke('config:get'),
  onShown: (handler) => {
    const listener = (): void => handler()
    ipcRenderer.on('capture:shown', listener)
    return () => {
      ipcRenderer.removeListener('capture:shown', listener)
    }
  },
}

contextBridge.exposeInMainWorld('api', api)
