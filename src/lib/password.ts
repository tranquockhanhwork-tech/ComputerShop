import {
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";

const passwordSeparator = ".";
const keyLength = 64;

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("base64url");
  const hash = scryptSync(password, salt, keyLength).toString("base64url");

  return `${salt}${passwordSeparator}${hash}`;
}

export function verifyPassword(password: string, passwordHash: string) {
  const [salt, storedHash, extra] = passwordHash.split(passwordSeparator);

  if (!salt || !storedHash || extra !== undefined) {
    return false;
  }

  const submittedHash = scryptSync(password, salt, keyLength);
  const storedHashBuffer = Buffer.from(storedHash, "base64url");

  if (submittedHash.length !== storedHashBuffer.length) {
    return false;
  }

  return timingSafeEqual(submittedHash, storedHashBuffer);
}
