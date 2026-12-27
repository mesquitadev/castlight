import { ScreenRole } from "@castlight/shared";
import { getSidecarUrl } from "../lib/sidecar";

/**
 * Broadcast an event to connected screens
 * @param event - Event name (e.g., "content:clear", "background:change")
 * @param data - Event data payload
 * @param roles - Target screen roles (defaults to all presentation screens)
 */
export async function broadcast(
  event: string,
  data: any,
  roles: ScreenRole[] = [
    ScreenRole.Public,
    ScreenRole.Stage,
    ScreenRole.Stream,
    ScreenRole.Monitor,
  ]
): Promise<void> {
  try {
    const response = await fetch(`${getSidecarUrl()}/api/screens/broadcast`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event, roles, data }),
    });

    if (!response.ok) {
      throw new Error(`Broadcast failed: ${response.statusText}`);
    }
  } catch (error) {
    console.error("Failed to broadcast event:", error);
    throw error;
  }
}

/**
 * Broadcast to a specific screen role only
 */
export function broadcastToRole(event: string, data: any, role: ScreenRole): Promise<void> {
  return broadcast(event, data, [role]);
}

/**
 * Broadcast to all screens
 */
export function broadcastToAll(event: string, data: any): Promise<void> {
  return broadcast(event, data, Object.values(ScreenRole) as ScreenRole[]);
}
