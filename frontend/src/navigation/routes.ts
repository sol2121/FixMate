import type { Href } from 'expo-router';
import type { WorkspaceRole } from '../theme/tokens';

export type NavItem = {
  key: string;
href: Extract<Href, string>;
  icon: string;
  labelKey:
    | 'navHome'
    | 'navGuides'
    | 'navFind'
    | 'navRequests'
    | 'navMessages'
    | 'navProfile'
    | 'navDashboard'
    | 'navServiceRequests'
    | 'navMyServices'
    | 'navAvailability'
    | 'navEarnings'
    | 'navCustomers'
    | 'navTechnicians'
    | 'navPayments'
    | 'navComplaints'
    | 'navReports'
    | 'navSettings';
};

export const customerNav: NavItem[] = [
  { key: 'home', href: '/customer', icon: '🏠', labelKey: 'navHome' },
  { key: 'guides', href: '/customer/guides', icon: '📘', labelKey: 'navGuides' },
  { key: 'find', href: '/customer/technicians', icon: '🔧', labelKey: 'navFind' },
  { key: 'requests', href: '/customer/requests', icon: '📋', labelKey: 'navRequests' },
];

export const technicianNav: NavItem[] = [
  {
    key: 'dashboard',
    href: '/technician',
    icon: '📊',
    labelKey: 'navDashboard',
  },
];

export const adminNav: NavItem[] = [
  {
    key: 'dashboard',
    href: '/admin',
    icon: '📊',
    labelKey: 'navDashboard',
  },
];

export function navForRole(role: WorkspaceRole) {
  if (role === 'technician') return technicianNav;
  if (role === 'admin') return adminNav;
  return customerNav;
}

export function homeForRole(role: WorkspaceRole) {
  if (role === 'technician') return '/technician';
  if (role === 'admin') return '/admin';
  return '/customer';
}
