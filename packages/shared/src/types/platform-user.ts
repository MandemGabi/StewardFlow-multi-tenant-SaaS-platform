import type { Database } from "../database.types";
import type { PlatformRole } from "../roles";

type PlatformUserRow = Database["public"]["Tables"]["platform_users"]["Row"];

export interface PlatformUser {
  id: string;
  role: PlatformRole;
  firstName: string;
  lastName: string;
  isActive: boolean;
  createdAt: string;
}

export function mapPlatformUserRow(row: PlatformUserRow): PlatformUser {
  return {
    id: row.id,
    role: row.role,
    firstName: row.first_name,
    lastName: row.last_name,
    isActive: row.is_active,
    createdAt: row.created_at,
  };
}
