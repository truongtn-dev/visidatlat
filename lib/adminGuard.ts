import {
  extractAdminKeyFromRequest,
  extractAdminSessionFromRequest,
  isValidAdminKey,
  verifyAdminSessionToken,
} from "./chatStatsAuth";

export function isAuthorizedAdminRequest(req: Request) {
  const headerKey = extractAdminKeyFromRequest(req);
  if (headerKey && isValidAdminKey(headerKey)) return true;

  const session = extractAdminSessionFromRequest(req);
  if (session && verifyAdminSessionToken(session)) return true;

  return false;
}
