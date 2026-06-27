export function getRequiredSessionSecret(
  envName: "ADMIN_SESSION_SECRET" | "USER_SESSION_SECRET",
  developmentFallback: string,
) {
  const configuredSecret = process.env[envName]?.trim();

  if (configuredSecret) {
    return configuredSecret;
  }

  if (process.env.NODE_ENV !== "production") {
    return developmentFallback;
  }

  throw new Error(`${envName} is required in production.`);
}
