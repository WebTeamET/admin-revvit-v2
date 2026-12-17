export const queryKeys = {
  users: {
    all: ['users'],
    list: (filters = {}) => ['users', 'list', filters],
    detail: (id) => ['users', 'detail', id],
  },
  vehicles: {
    all: ['vehicles'],
    list: (filters = {}) => ['vehicles', 'list', filters],
    detail: (id) => ['vehicles', 'detail', id],
  },
  announcements: {
    all: ['announcements'],
    list: (filters = {}) => ['announcements', 'list', filters],
    detail: (id) => ['announcements', 'detail', id],
  },
  notifications: {
    all: ['notifications'],
    list: (filters = {}) => ['notifications', 'list', filters],
  },
  settings: {
    all: ['settings'],
    list: (filters = {}) => ['settings', 'list', filters],
  },
  options: {
    all: ['options'],
    list: (category) => ['options', 'admin-list', category],
  },
  tax: {
    all: ['tax'],
    list: (filters = {}) => ['tax', 'list', filters],
  },
  templates: {
    all: ['templates'],
    list: (filters = {}) => ['templates', 'list', filters],
  },
  terms: {
    all: ['terms'],
    list: (filters = {}) => ['terms', 'list', filters],
  },
  reports: {
    all: ['reports'],
    list: (filters = {}) => ['reports', 'list', filters],
  },
  dashboard: {
    all: ['dashboard'],
  },
  featureFlags: {
    all: ['featureFlags'],
    list: () => ['featureFlags', 'list'],
  },
  support: {
    all: ['support'],
    list: (filters = {}) => ['support', 'list', filters],
    detail: (id) => ['support', 'detail', id],
  },
}

export default queryKeys
