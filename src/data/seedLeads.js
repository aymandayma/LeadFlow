import { getRelativeLocalDateString } from '../utils/dateUtils';

export function createSeedLeads() {
  const now = Date.now();
  return [
    {
      id: 'seed-1',
      name: 'Maya Patel',
      email: 'maya.patel@brightstudio.co',
      phone: '+1 (415) 555-0192',
      status: 'Contacted',
      followUpDate: getRelativeLocalDateString(-2),
      createdAt: new Date(now - 7 * 86400000).toISOString(),
    },
    {
      id: 'seed-2',
      name: 'Daniel Brooks',
      email: 'dbrooks@northwoodhome.com',
      phone: '+1 (312) 555-0148',
      status: 'New',
      followUpDate: getRelativeLocalDateString(-1),
      createdAt: new Date(now - 5 * 86400000).toISOString(),
    },
    {
      id: 'seed-3',
      name: 'Hannah Lindqvist',
      email: 'hannah@ateliernord.io',
      phone: '+1 (206) 555-0163',
      status: 'Contacted',
      followUpDate: getRelativeLocalDateString(0),
      createdAt: new Date(now - 4 * 86400000).toISOString(),
    },
    {
      id: 'seed-4',
      name: 'Liam O’Connor',
      email: 'liam@greenleafconsulting.com',
      phone: '+1 (646) 555-0129',
      status: 'New',
      followUpDate: getRelativeLocalDateString(3),
      createdAt: new Date(now - 3 * 86400000).toISOString(),
    },
    {
      id: 'seed-5',
      name: 'Sofia Mendoza',
      email: 'sofia@solsticebakery.co',
      phone: '+1 (512) 555-0174',
      status: 'New',
      followUpDate: getRelativeLocalDateString(5),
      createdAt: new Date(now - 2 * 86400000).toISOString(),
    },
    {
      id: 'seed-6',
      name: 'Noah Takahashi',
      email: 'noah@harborlogistics.net',
      phone: '+1 (617) 555-0135',
      status: 'Won',
      followUpDate: getRelativeLocalDateString(-4),
      createdAt: new Date(now - 10 * 86400000).toISOString(),
    },
    {
      id: 'seed-7',
      name: 'Claire Bennett',
      email: 'claire.bennett@oakridgepress.com',
      phone: '',
      status: 'Lost',
      followUpDate: getRelativeLocalDateString(-6),
      createdAt: new Date(now - 14 * 86400000).toISOString(),
    },
  ];
}

export const DEFAULT_PROFILE = {
  name: 'Alex Morgan',
  role: 'Sales Lead',
  email: 'alex.morgan@leadflow.app',
};
