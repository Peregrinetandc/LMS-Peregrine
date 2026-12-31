import type { NavItem } from '@/components/DashboardNavDrawer'

/** Primary destinations shown in the learner mobile bottom bar (max 4; the
 *  last "More" cell opens the full drawer). */
export const LEARNER_PRIMARY_NAV: NavItem[] = [
  { href: '/dashboard', label: 'Home', icon: 'dashboard' },
  { href: '/dashboard/my-courses', label: 'My Courses', icon: 'myCourses' },
  { href: '/dashboard/streak', label: 'Streak', icon: 'streak' },
]
