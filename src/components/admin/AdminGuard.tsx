import { useEffect, useState } from 'react'
import { Navigate } from 'react-router'
import { syncRobotsMeta } from '@/hooks/usePageMeta'
import { hasSupabase, supabase } from '@/lib/supabase'
import { getVerifiedAdminSession, verifyAdminUser } from '@/services/adminAuthService'
import type { AdminSession } from '@/types'
import { AdminLayout } from './AdminLayout'

export default function AdminGuard() {
  const [checked, setChecked] = useState(false)
  const [session, setSession] = useState<AdminSession | null>(null)

  useEffect(() => {
    syncRobotsMeta(true)

    let active = true
    async function init() {
      try {
        const verified = await getVerifiedAdminSession()
        if (!active) return
        setSession(verified)
      } catch {
        if (!active) return
        setSession(null)
      } finally {
        if (active) setChecked(true)
      }
    }
    void init()

    if (!hasSupabase() || !supabase) {
      return () => {
        active = false
      }
    }

    const { data: subscription } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      if (!active) return
      if (!nextSession?.user?.id) {
        setSession(null)
        setChecked(true)
        return
      }
      try {
        const verified = await verifyAdminUser(nextSession.user.id)
        if (!active) return
        if (!verified) {
          await supabase?.auth.signOut().catch(() => {})
          setSession(null)
        } else {
          setSession(verified)
        }
      } catch {
        if (!active) return
        setSession(null)
      } finally {
        if (active) setChecked(true)
      }
    })

    return () => {
      active = false
      subscription.subscription.unsubscribe()
    }
  }, [])

  if (!checked) {
    return (
      <div className="min-h-screen bg-ice lg:flex" aria-busy="true" aria-label="Checking administrator access">
        <div className="hidden w-[260px] border-r border-line/60 bg-white p-6 lg:block">
          <div className="h-7 w-32 rounded-lg bg-ice" />
          <div className="mt-8 space-y-2.5">
            {[0, 1, 2, 3, 4, 5].map((n) => (
              <div key={n} className="h-11 rounded-xl bg-ice" />
            ))}
          </div>
        </div>
        <div className="flex-1 p-6 sm:p-8 space-y-6">
          <div className="h-10 w-56 rounded-xl bg-white" />
          <div className="h-44 rounded-2xl bg-white" />
          <div className="h-64 rounded-2xl bg-white" />
        </div>
      </div>
    )
  }

  if (!session) {
    return <Navigate to="/admin/login" replace />
  }

  return <AdminLayout session={session} />
}
