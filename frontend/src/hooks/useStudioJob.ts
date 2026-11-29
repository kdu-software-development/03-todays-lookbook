import { useEffect, useState, useSyncExternalStore } from 'react'
import { JobCoordinator } from '../services/jobs'
export function useStudioJob<I,R>() {
  const [runner] = useState(() => new JobCoordinator<I,R>())
  const state = useSyncExternalStore(runner.subscribe, runner.getSnapshot)
  useEffect(() => () => runner.cancel(), [runner])
  return { ...state, busy: state.phase === 'PROCESSING' || state.phase === 'RENDERING', run: runner.run, cancel: runner.cancel, read: runner.getSnapshot }
}
