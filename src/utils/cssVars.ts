export function setCssVars(element: HTMLElement, vars: Record<`--${string}`, string | number>) {
  for (const [name, value] of Object.entries(vars)) element.style.setProperty(name, String(value))
}
