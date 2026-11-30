import { Candidate, JobBrief, OutreachDraft, PipelineMetrics } from './types';

/**
 * Native TalentOrbit Automation & Notification Engine
 * Replaces external n8n workflows with built-in Next.js orchestration,
 * direct Slack/Telegram webhooks, and Vercel Cron scheduling.
 */

export async function sendSlackNotification(text: string): Promise<boolean> {
  const webhookUrl = process.env.SLACK_WEBHOOK_URL;
  if (!webhookUrl) return false;

  try {
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });
    return res.ok;
  } catch (err) {
    console.warn('[Automation] Slack notification failed:', err);
    return false;
  }
}

export async function sendTelegramNotification(text: string): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return false;

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'Markdown',
      }),
    });
    return res.ok;
  } catch (err) {
    console.warn('[Automation] Telegram notification failed:', err);
    return false;
  }
}

export async function notifyApprovalGate(brief: JobBrief, shortlist: Candidate[]) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const summary = shortlist
    .map((c, i) => `${i + 1}. *${c.name}* (${c.currentTitle} @ ${c.currentCompany}) — Score: ${c.score}/100`)
    .join('\n');

  const message =
    `⚡ *TalentOrbit Human Gate*: ${shortlist.length} candidates shortlisted for *${brief.title}*\n\n` +
    `${summary}\n\n` +
    `Review & Approve in Dashboard: ${appUrl}/dashboard`;

  const [slackSent, telegramSent] = await Promise.all([
    sendSlackNotification(message),
    sendTelegramNotification(message),
  ]);

  return { slackSent, telegramSent };
}

export function scheduleFollowUp(draft: OutreachDraft, delayHours = 72): OutreachDraft {
  const due = new Date(Date.now() + delayHours * 60 * 60 * 1000).toISOString();
  return {
    ...draft,
    followUpDueAt: due,
  };
}

export async function dispatchWeeklyDigest(metrics: PipelineMetrics) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const message =
    `📊 *TalentOrbit Weekly Recruiting Digest*\n` +
    `• Profiles Sourced: ${metrics.totalSourced}\n` +
    `• Shortlisted: ${metrics.totalShortlisted}\n` +
    `• Approved: ${metrics.totalApproved}\n` +
    `• Reply Rate: ${metrics.replyRatePct}%\n` +
    `• Hours Saved: ${metrics.hoursSavedVsAgency} hrs\n` +
    `• Capital Saved: $${metrics.estimatedCostSavings.toLocaleString()}\n\n` +
    `Dashboard: ${appUrl}/dashboard`;

  const [slackSent, telegramSent] = await Promise.all([
    sendSlackNotification(message),
    sendTelegramNotification(message),
  ]);

  return { slackSent, telegramSent, message };
}
