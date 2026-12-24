const images = import.meta.glob<string>('@/assets/projects/*/*.webp', {
  eager: true,
  import: 'default',
})

/** Address of an image in the folder of a project, or undefined when it has none. */
export function projectImage(slug: string, name: 'preview' | 'desktop' | 'mobile') {
  return images[`/src/assets/projects/${slug}/${name}.webp`]
}
