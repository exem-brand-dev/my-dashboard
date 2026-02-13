import type { VercelWebhookPayload } from "./vercel-webhook";

const STATUS_MAP: Record<string, { emoji: string; label: string }> = {
  "deployment.succeeded": { emoji: ":white_check_mark:", label: "Succeeded" },
  "deployment.error": { emoji: ":rotating_light:", label: "Error" },
  "deployment.canceled": { emoji: ":no_entry_sign:", label: "Canceled" },
};

export function formatDeploymentMessage(
  eventType: string,
  payload: VercelWebhookPayload["payload"],
): { text: string; username: string; icon_url: string } {
  const { deployment } = payload;
  const meta = deployment.meta;
  const status = STATUS_MAP[eventType] ?? { emoji: ":grey_question:", label: eventType };

  const lines: string[] = [
    `${status.emoji} **Deployment ${status.label}**`,
    "",
    "| Field | Value |",
    "|:------|:------|",
    `| **Project** | ${deployment.name} |`,
    `| **URL** | [https://${deployment.url}](https://${deployment.url}) |`,
  ];

  if (meta?.githubCommitRef) {
    lines.push(`| **Branch** | \`${meta.githubCommitRef}\` |`);
  }
  if (meta?.githubCommitSha) {
    const shortSha = meta.githubCommitSha.substring(0, 7);
    const commitUrl =
      meta.githubOrg && meta.githubRepo
        ? `[${shortSha}](https://github.com/${meta.githubOrg}/${meta.githubRepo}/commit/${meta.githubCommitSha})`
        : `\`${shortSha}\``;
    lines.push(`| **Commit** | ${commitUrl} |`);
  }
  if (meta?.githubCommitMessage) {
    lines.push(`| **Message** | ${meta.githubCommitMessage} |`);
  }
  if (meta?.githubCommitAuthorName) {
    lines.push(`| **Author** | ${meta.githubCommitAuthorName} |`);
  }

  if (payload.target) {
    lines.push(`| **Target** | ${payload.target} |`);
  }

  return {
    text: lines.join("\n"),
    username: "Vercel",
    icon_url: "https://assets.vercel.com/image/upload/front/favicon/vercel/favicon.ico",
  };
}

export async function sendToMattermost(
  webhookUrl: string,
  message: { text: string; username: string; icon_url: string },
): Promise<{ ok: boolean; status: number }> {
  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(message),
  });

  return { ok: response.ok, status: response.status };
}
