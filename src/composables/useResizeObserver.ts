import { onMounted, onUnmounted } from 'vue'

/** Call back when an element gets its first size, and every time that the size changes. */
export function useResizeObserver(
  elements: () => Iterable<Element | null | undefined>,
  callback: () => void,
) {
  const observer = new ResizeObserver(() => callback())
  onMounted(() => {
    for (const element of elements()) if (element) observer.observe(element)
  })
  onUnmounted(() => observer.disconnect())
}
