import { createHmac, timingSafeEqual } from "crypto";

export interface VercelWebhookPayload {
  id: string;
  type: string;
  createdAt: number;
  region: string | null;
  payload: {
    team?: { id: string };
    user?: { id: string };
    deployment: {
      id: string;
      url: string;
      name: string;
      meta: Record<string, string | undefined>;
    };
    links?: {
      deployment: string;
      project: string;
    };
    target: string | null;
    project?: { id: string };
    plan?: string;
    regions?: string[];
  };
}

export const RELEVANT_EVENTS = new Set([
  "deployment.succeeded",
  "deployment.error",
  "deployment.canceled",
]);

export function verifyVercelSignature(
  body: string,
  signature: string,
  secret: string,
): boolean {
  const digest = createHmac("sha1", secret).update(body).digest("hex");

  try {
    return timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(digest),
    );
  } catch {
    return false;
  }
}
