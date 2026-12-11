import { Hono } from 'hono';
import { requireAuth } from '../middleware/require-auth';
import { requireRole } from '../middleware/require-role';
import { getDashboard } from '../services/dashboard.service';
import type { AppEnv } from '../types';

export const dashboardRoutes = new Hono<AppEnv>()

dashboardRoutes.get('/', requireAuth, requireRole('agent'), async (c) => {
    const dashboard = await getDashboard()
    return c.json({ data : dashboard })
})