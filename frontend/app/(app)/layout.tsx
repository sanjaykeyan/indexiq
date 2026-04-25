import { ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

interface LayoutProps {
  children: ReactNode
}

export default async function AppLayout({ children }: LayoutProps) {
  // Try to get user, but don't fail if Supabase not configured (demo mode)
  let user = null
  try {
    const supabase = await createClient()
    const result = await supabase.auth.getUser()
    user = result.data?.user || null
  } catch (error) {
    // Supabase not configured, continue in demo mode
  }

  // Only redirect if Supabase is configured and no user
  if (!user && process.env.NEXT_PUBLIC_SUPABASE_URL) {
    redirect('/login')
  }

  return (
    <div className="flex flex-col h-screen bg-white">
      <main className="flex-1 overflow-y-auto pb-20">
        {children}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex justify-around">
        <Link
          href="/invest"
          className="flex-1 py-3 px-4 text-center font-medium text-sm hover:bg-gray-50"
        >
          💰 Invest
        </Link>
        <Link
          href="/connect"
          className="flex-1 py-3 px-4 text-center font-medium text-sm hover:bg-gray-50"
        >
          🤝 Connect
        </Link>
      </nav>
    </div>
  )
}
