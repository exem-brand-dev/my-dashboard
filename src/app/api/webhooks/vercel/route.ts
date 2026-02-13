import { NextRequest, NextResponse } from "next/server";
import {
  verifyVercelSignature,
  RELEVANT_EVENTS,
  type VercelWebhookPayload,
} from "@/lib/vercel-webhook";
import { formatDeploymentMessage, sendToMattermost } from "@/lib/mattermost";

export async function POST(request: NextRequest) {
  const secret = process.env.VERCEL_WEBHOOK_SECRET;
  const mattermostUrl = process.env.MATTERMOST_WEBHOOK_URL;

  if (!secret || !mattermostUrl) {
    console.error("Missing VERCEL_WEBHOOK_SECRET or MATTERMOST_WEBHOOK_URL");
    return NextResponse.json(
      { error: "Server misconfiguration" },
      { status: 500 },
    );
  }

  const rawBody = await request.text();

  const signature = request.headers.get("x-vercel-signature");
  if (!signature) {
    return NextResponse.json(
      { error: "Missing signature" },
      { status: 401 },
    );
  }

  if (!verifyVercelSignature(rawBody, signature, secret)) {
    return NextResponse.json(
      { error: "Invalid signature" },
      { status: 401 },
    );
  }

  let webhookEvent: VercelWebhookPayload;
  try {
    webhookEvent = JSON.parse(rawBody);
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON" },
      { status: 400 },
    );
  }

  if (!RELEVANT_EVENTS.has(webhookEvent.type)) {
    return NextResponse.json({ ok: true, skipped: true });
  }

  try {
    const message = formatDeploymentMessage(
      webhookEvent.type,
      webhookEvent.payload,
    );
    const result = await sendToMattermost(mattermostUrl, message);

    if (!result.ok) {
      console.error(`Mattermost webhook returned status ${result.status}`);
      return NextResponse.json(
        { error: "Failed to notify Mattermost" },
        { status: 502 },
      );
    }
  } catch (error) {
    console.error("Failed to send to Mattermost:", error);
    return NextResponse.json(
      { error: "Failed to notify Mattermost" },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
