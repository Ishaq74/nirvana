// Seed memberships (roles) for better-auth RBAC
export const memberSeed = [
  {
    id: 'member-admin-0001',
    organizationId: 'org-main-0001',
    userId: 'user-admin-0001',
    role: 'admin',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'member-editor-0001',
    organizationId: 'org-main-0001',
    userId: 'user-editor-0001',
    role: 'editor',
    createdAt: new Date().toISOString(),
  }
];
