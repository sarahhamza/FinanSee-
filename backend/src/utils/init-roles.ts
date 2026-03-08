import { Role } from '../models/role.model';
import { logger } from '../utils/logger';

export const initializeRoles = async () => {
  try {
    const roles = [
      {
        name: 'Platform Admin',
        description: 'Administrateur de la plateforme avec accès complet',
        permissions: {
          platform_admin: true,
          manage_all_tenants: true,
          manage_system: true,
        },
      },
      {
        name: 'Business Owner',
        description: 'Propriétaire de l\'entreprise avec tous les droits',
        permissions: {
          manage_tenant: true,
          manage_users: true,
          manage_roles: true,
          manage_invoices: true,
          manage_expenses: true,
          manage_clients: true,
          view_dashboard: true,
          view_reports: true,
          view_all: true,
          edit_all: true,
          delete_all: true,
        },
      },
      {
        name: 'Business Admin',
        description: 'Administrateur de l\'entreprise - gestion complète',
        permissions: {
          manage_users: true,
          manage_roles: true,
          manage_invoices: true,
          manage_expenses: true,
          manage_clients: true,
          view_dashboard: true,
          view_reports: true,
          view_all: true,
          edit_all: true,
        },
      },
      {
        name: 'Accountant',
        description: 'Comptable - gestion financière',
        permissions: {
          manage_invoices: true,
          manage_expenses: true,
          manage_clients: true,
          view_dashboard: true,
          view_reports: true,
          view_financial: true,
          edit_financial: true,
        },
      },
      {
        name: 'Team Member',
        description: 'Membre de l\'équipe - accès limité',
        permissions: {
          create_expenses: true,
          view_own_expenses: true,
          view_clients: true,
        },
      },
    ];

    for (const roleData of roles) {
      const [role, created] = await Role.findOrCreate({
        where: { name: roleData.name },
        defaults: roleData,
      });

      if (created) {
        logger.info(`Role created: ${role.name}`);
      } else {
        logger.info(`Role already exists: ${role.name}`);
      }
    }

    logger.info('Roles initialization complete');
  } catch (error) {
    logger.error('Error initializing roles:', error);
    throw error;
  }
};
