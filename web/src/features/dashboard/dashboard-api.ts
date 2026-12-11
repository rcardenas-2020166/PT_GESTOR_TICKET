import { apiFetch } from '@/lib/api'
import type { DashboardData } from './types'

export async function fetchDashboard()
{
    const { data } = await apiFetch<{ data : DashboardData }>('/dashboard')
    return data
}