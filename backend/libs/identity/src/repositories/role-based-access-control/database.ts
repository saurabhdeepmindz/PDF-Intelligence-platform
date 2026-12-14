/**
 * @file    database.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * The PostgreSQL class of the user and role records. In plain words: the only code that reads and writes users, roles and their links; every read and write is inside one tenant, so another tenant's row looks like it does not exist.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/libs/identity/src/repositories/role-based-access-control/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-IDN01-009
 * @ac       AC-IDN-06, AC-IDN-07, AC-IDN-08, AC-SEC-PADM-07-02, AC-SEC-PADM-07-03
 * @subtask  ST-IDN01-009-BE-03
 */

import { Prisma } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import type { IdentityTx, RoleBasedAccessControlRepository, RoleRecord, RoleToSave, UserListOptions, UserPage, UserRecord, UserToSave } from './contract';

interface Handle extends IdentityTx { client: Prisma.TransactionClient }
type RoleRow = Awaited<ReturnType<PrismaClient['role']['findUniqueOrThrow']>>;
type UserRow = Awaited<ReturnType<PrismaClient['user']['findUniqueOrThrow']>> & { roles: { roleId: string }[] };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * PrismaRoleBasedAccessControlRepository
 * The only code that touches PostgreSQL for users and roles.
 * In plain words: reads and saves users, roles and the links between them for one tenant at a time.
 *
 * @story    US-IDN01-009
 * @subtask  ST-IDN01-009-BE-03
 * @ac       AC-SEC-PADM-07-02
 */
export class PrismaRoleBasedAccessControlRepository implements RoleBasedAccessControlRepository {
  constructor(private readonly db: PrismaClient) {}

  async inTransaction<T>(work: (tx: IdentityTx) => Promise<T>): Promise<T> {
    return this.db.$transaction(async (client) => work({ kind: 'identity-tx', client } as Handle));
  }

  async listRoles(tenantId: string, tx?: IdentityTx): Promise<RoleRecord[]> {
    const rows = await this.client(tx).role.findMany({ where: { OR: [{ tenantId: null }, { tenantId }] }, orderBy: [{ standard: 'desc' }, { createdAt: 'asc' }, { id: 'asc' }] });
    return rows.map((r) => this.toRole(r));
  }

  async findRole(tenantId: string, id: string, tx?: IdentityTx): Promise<RoleRecord | undefined> {
    const row = await this.client(tx).role.findFirst({ where: { id, OR: [{ tenantId: null }, { tenantId }] } });
    return row ? this.toRole(row) : undefined;
  }

  async saveRole(tx: IdentityTx, input: RoleToSave): Promise<RoleRecord> {
    const client = (tx as Handle).client;
    try {
      const { id, tenantId, actorId, name, rights } = input;
      if (!id) return this.toRole(await client.role.create({ data: { tenantId, name: name as string, standard: false, scope: 'tenant', rights: rights as string[], createdBy: actorId, updatedBy: actorId } }));
      const hit = await client.role.updateMany({ where: { id, tenantId, standard: false }, data: { ...(name !== undefined ? { name } : {}), ...(rights !== undefined ? { rights } : {}), updatedBy: actorId, updatedAt: new Date() } });
      if (hit.count === 0) throw new Error('ROLE_NOT_FOUND');
      return this.toRole(await client.role.findUniqueOrThrow({ where: { id } }));
    } catch (e) {
      throw this.named(e);
    }
  }

  async removeRole(tx: IdentityTx, tenantId: string, id: string): Promise<string[]> {
    const client = (tx as Handle).client;
    const holders = (await client.userRole.findMany({ where: { roleId: id, role: { tenantId, standard: false } }, select: { userId: true } })).map((h) => h.userId);
    const hit = await client.role.deleteMany({ where: { id, tenantId, standard: false } });
    if (hit.count === 0) throw new Error('ROLE_NOT_FOUND');
    return holders;
  }

  async usersWithRole(tenantId: string, roleId: string, tx?: IdentityTx): Promise<string[]> {
    const rows = await this.client(tx).userRole.findMany({ where: { roleId, user: { tenantId } }, select: { userId: true } });
    return rows.map((r) => r.userId);
  }

  async findUser(tenantId: string, id: string, tx?: IdentityTx): Promise<UserRecord | undefined> {
    const row = await this.client(tx).user.findFirst({ where: { id, tenantId }, include: { roles: { select: { roleId: true } } } });
    return row ? this.toUser(row) : undefined;
  }

  async listUsers(o: UserListOptions): Promise<UserPage> {
    const after = this.cursorToId(o.cursor);
    const rows = await this.db.user.findMany({
      where: { tenantId: o.tenantId, ...(o.status ? { status: o.status } : {}) }, orderBy: [{ createdAt: 'asc' }, { id: 'asc' }], take: o.limit + 1,
      include: { roles: { select: { roleId: true } } }, ...(after ? { cursor: { id: after }, skip: 1 } : {}),
    });
    const items = rows.slice(0, o.limit).map((r) => this.toUser(r));
    return { items, nextCursor: rows.length > o.limit ? Buffer.from(items[items.length - 1].id).toString('base64url') : undefined };
  }

  async setUserRoles(tx: IdentityTx, tenantId: string, userId: string, roleIds: string[], actorId: string): Promise<UserRecord> {
    const client = (tx as Handle).client;
    const user = await client.user.findFirst({ where: { id: userId, tenantId } });
    if (!user) throw new Error('USER_NOT_FOUND');
    await client.userRole.deleteMany({ where: { userId } });
    if (roleIds.length > 0) await client.userRole.createMany({ data: roleIds.map((roleId) => ({ userId, roleId, createdBy: actorId })) });
    await client.user.update({ where: { id: userId }, data: { updatedBy: actorId, updatedAt: new Date() } });
    return this.toUser(await client.user.findUniqueOrThrow({ where: { id: userId }, include: { roles: { select: { roleId: true } } } }));
  }

  async countActiveHolders(tenantId: string, roleId: string, exceptUserId: string, tx?: IdentityTx): Promise<number> {
    return this.client(tx).userRole.count({ where: { roleId, userId: { not: exceptUserId }, user: { tenantId, status: 'active' } } });
  }

  async saveUser(input: UserToSave): Promise<UserRecord> {
    try {
      const row = await this.db.user.create({
        data: { tenantId: input.tenantId, email: input.email, displayName: input.displayName ?? null, identitySubject: input.identitySubject ?? null, status: input.status ?? 'active', createdBy: input.actorId, updatedBy: input.actorId },
        include: { roles: { select: { roleId: true } } },
      });
      return this.toUser(row);
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') throw new Error('USER_EMAIL_TAKEN');
      throw e;
    }
  }

  private client(tx?: IdentityTx): Prisma.TransactionClient | PrismaClient { return tx ? (tx as Handle).client : this.db; }

  private cursorToId(cursor: string | undefined): string | undefined {
    if (!cursor) return undefined;
    const id = Buffer.from(cursor, 'base64url').toString('utf8');
    if (!UUID.test(id)) throw new Error('CURSOR_INVALID');
    return id;
  }

  /** Turn a database refusal into a named error of the contract file; anything else passes on unchanged. */
  private named(e: unknown): unknown {
    if (!(e instanceof Prisma.PrismaClientKnownRequestError)) return e;
    if (e.code === 'P2002') return new Error('ROLE_NAME_TAKEN');
    if (e.code === 'P2025') return new Error('ROLE_NOT_FOUND');
    return e;
  }

  private toRole(r: RoleRow): RoleRecord {
    return { id: r.id, tenantId: r.tenantId ?? undefined, name: r.name, standard: r.standard, scope: r.scope as 'platform' | 'tenant', rights: (r.rights as unknown as string[]) ?? [], createdAt: r.createdAt, updatedAt: r.updatedAt };
  }

  private toUser(r: UserRow): UserRecord {
    return { id: r.id, tenantId: r.tenantId, email: r.email, displayName: r.displayName ?? undefined, status: r.status as 'active' | 'disabled', roleIds: r.roles.map((x) => x.roleId).sort(), lastSignInAt: r.lastSignInAt ?? undefined, createdAt: r.createdAt };
  }
}
