import { ViewTransition, type ReactNode } from 'react'

export default function Template({ children }: { children: ReactNode }) {
  return (
    <ViewTransition default="none">
      <div>{children}</div>
    </ViewTransition>
  )
}
