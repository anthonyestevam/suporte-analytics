import { customers } from '../data/mock'

/** "Maria das Graças" -> "maria-das-gracas" */
export const slugify = (name: string) =>
  name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export const findBySlug = (slug?: string) => customers.find((c) => slugify(c.name) === slug)
