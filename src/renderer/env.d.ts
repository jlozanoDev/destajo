import type { DesTajoApi } from '../shared/contracts/api'

declare global {
  interface Window {
    api: DesTajoApi
  }
}

export {}
