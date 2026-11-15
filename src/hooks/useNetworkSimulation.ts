import { useEffect } from 'react'
import { useSimulationStore } from '@/store/simulationStore'

/** Start de simulatielus zolang het component gemount is; pauzeert in een verborgen tabblad. */
export function useNetworkSimulation() {
  const init = useSimulationStore((s) => s.init)
  const tick = useSimulationStore((s) => s.tick)

  useEffect(() => {
    init()
    let last = performance.now()
    const id = window.setInterval(() => {
      const now = performance.now()
      const dt = Math.min(0.5, (now - last) / 1000)
      last = now
      if (document.visibilityState === 'visible') tick(dt)
    }, 100)
    return () => clearInterval(id)
  }, [init, tick])
}
