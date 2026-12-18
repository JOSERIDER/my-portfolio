export const plans = [
  {
    id: 'landing',
    name: 'Landing page',
    short: 'Landing',
    service: 'Development',
    items: ['Responsive layout', 'Contact form', 'Image optimization', 'Launch checks'],
  },
  {
    id: 'app',
    name: 'Web application',
    short: 'App',
    service: 'Development',
    items: ['User flows', 'API integration', 'Loading and error states', 'Interaction tests'],
  },
  {
    id: 'components',
    name: 'UI library',
    short: 'UI kit',
    service: 'Development',
    items: ['Component inventory', 'Reusable components', 'Keyboard navigation', 'Usage examples'],
  },
  {
    id: 'audit',
    name: 'Frontend audit',
    short: 'Audit',
    service: 'Review',
    items: ['Performance profiling', 'Accessibility review', 'Code review', 'Prioritized fixes'],
  },
] as const

export type PricingPlan = (typeof plans)[number]
export type Budget = PricingPlan['id'] | '' | 'undecided'

export function formatPlanLabel(plan: PricingPlan) {
  return plan.name
}
