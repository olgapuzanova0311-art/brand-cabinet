import { type ReactNode } from 'react'
import BottomNav from './BottomNav'

export default function PageLayout({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-brand-light pb-24 md:pb-8">
      <div className="mx-auto max-w-md px-4 pt-6 md:max-w-2xl">
        {title && <h1 className="mb-4 text-2xl font-bold text-gray-900">{title}</h1>}
        {children}
      </div>
      <BottomNav />
    </div>
  )
}
