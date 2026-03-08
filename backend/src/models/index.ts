import { User } from './user.model';
import { Tenant } from './tenant.model';
import { Role } from './role.model';
import { UserTenant } from './user-tenant.model';
import { Invitation } from './invitation.model';
import { TenantJoinRequest } from './tenant-join-request.model';
import { TaxRate } from './tax-rate.model';
import { CustomRole } from './custom-role.model';

// Define associations
User.belongsToMany(Tenant, { through: UserTenant, foreignKey: 'userId', as: 'tenants' });
Tenant.belongsToMany(User, { through: UserTenant, foreignKey: 'tenantId', as: 'users' });

UserTenant.belongsTo(User, { foreignKey: 'userId', as: 'user' });
UserTenant.belongsTo(Tenant, { foreignKey: 'tenantId', as: 'tenant' });
UserTenant.belongsTo(Role, { foreignKey: 'roleId', as: 'role' });

Invitation.belongsTo(Tenant, { foreignKey: 'tenantId', as: 'tenant' });
Invitation.belongsTo(Role, { foreignKey: 'roleId', as: 'role' });
Invitation.belongsTo(User, { foreignKey: 'invitedBy', as: 'inviter' });

TenantJoinRequest.belongsTo(User, { foreignKey: 'userId', as: 'user' });
TenantJoinRequest.belongsTo(Tenant, { foreignKey: 'tenantId', as: 'tenant' });
TenantJoinRequest.belongsTo(Role, { foreignKey: 'requestedRoleId', as: 'requestedRole' });
TenantJoinRequest.belongsTo(User, { foreignKey: 'reviewedBy', as: 'reviewer' });

TaxRate.belongsTo(Tenant, { foreignKey: 'tenantId', as: 'tenant' });
Tenant.hasMany(TaxRate, { foreignKey: 'tenantId', as: 'taxRates' });

CustomRole.belongsTo(Tenant, { foreignKey: 'tenantId', as: 'tenant' });
Tenant.hasMany(CustomRole, { foreignKey: 'tenantId', as: 'customRoles' });

UserTenant.belongsTo(CustomRole, { foreignKey: 'customRoleId', as: 'customRole' });

export {
  User,
  Tenant,
  Role,
  UserTenant,
  Invitation,
  TenantJoinRequest,
  TaxRate,
  CustomRole,
};
