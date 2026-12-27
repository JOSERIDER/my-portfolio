import { onMounted, onUnmounted } from 'vue'

type Target = EventTarget | null | undefined

/** Listen while the component is mounted. Pass a function for targets that its template renders. */
export function useEventListener<E extends Event>(
  target: Target | (() => Target),
  type: string,
  listener: (event: E) => void,
) {
  let source: Target
  onMounted(() => {
    source = typeof target === 'function' ? target() : target
    source?.addEventListener(type, listener as EventListener)
  })
  onUnmounted(() => source?.removeEventListener(type, listener as EventListener))
}
