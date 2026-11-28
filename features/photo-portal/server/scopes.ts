import { campuses } from '@/features/campuses/data'

export const photoScopeSlugs = [...campuses.map(({ slug }) => slug), 'panitia']
const photoScopes = new Set(photoScopeSlugs)

export const validScope = (scope: string) => photoScopes.has(scope)
