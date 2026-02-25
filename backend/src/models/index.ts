import { User } from './user.model';
import { Tenant } from './tenant.model';
import { Role } from './role.model';
import { UserTenant } from './user-tenant.model';

// Define associations
User.belongsToMany(Tenant, { through: UserTenant, foreignKey: 'userId', as: 'tenants' });
Tenant.belongsToMany(User, { through: UserTenant, foreignKey: 'tenantId', as: 'users' });

UserTenant.belongsTo(User, { foreignKey: 'userId', as: 'user' });
UserTenant.belongsTo(Tenant, { foreignKey: 'tenantId', as: 'tenant' });
UserTenant.belongsTo(Role, { foreignKey: 'roleId', as: 'role' });

export {
  User,
  Tenant,
  Role,
  UserTenant,
};
