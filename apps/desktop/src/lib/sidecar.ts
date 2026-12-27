import { SIDECAR_PORT } from "@castlight/shared";

let resolvedIp: string | null = null;
let resolving: Promise<string> | null = null;

export const SIDECAR_LOCAL_URL = `http://localhost:${SIDECAR_PORT}`;

// Resolve the network IP once from the sidecar health endpoint
export function resolveSidecarIp(): Promise<string> {
  if (resolvedIp) return Promise.resolve(resolvedIp);
  if (resolving) return resolving;

  resolving = fetch(`${SIDECAR_LOCAL_URL}/api/health`)
    .then((r) => r.json())
    .then((data) => {
      resolvedIp = data.ip || "localhost";
      return resolvedIp!;
    })
    .catch(() => {
      resolvedIp = "localhost";
      return "localhost";
    });

  return resolving;
}

// Start resolving immediately on import
resolveSidecarIp();

// Sync getter — returns network URL if already resolved, falls back to localhost
export function getSidecarUrl(): string {
  if (resolvedIp && resolvedIp !== "localhost") {
    return `http://${resolvedIp}:${SIDECAR_PORT}`;
  }
  return SIDECAR_LOCAL_URL;
}

export function getSidecarIp(): string {
  return resolvedIp || "localhost";
}
