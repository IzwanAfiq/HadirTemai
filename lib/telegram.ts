import { sql, ensureSchema } from './db';

// TELEGRAM_API_URL is only for local tests.
const API = process.env.TELEGRAM_API_URL || 'https://api.telegram.org';
export type TelegramConfig = { chatId: string; title: string };

export const telegramToken = () => process.env.TELEGRAM_BOT_TOKEN?.trim() || '';

export async function getTelegramConfig(): Promise<TelegramConfig | null> {
  await ensureSchema();
  const [row] = await sql<{ value: TelegramConfig }[]>`SELECT value FROM settings WHERE key = 'telegram'`;
  return row?.value?.chatId ? row.value : null;
}

export async function saveTelegramConfig(cfg: TelegramConfig | null) {
  if (!cfg) { await sql`DELETE FROM settings WHERE key = 'telegram'`; return; }
  await sql`INSERT INTO settings (key, value) VALUES ('telegram', ${sql.json(cfg)})
            ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`;
}

/** Calls a Bot API method. Throws with Telegram's own description on failure. */
export async function telegramCall<T = unknown>(method: string, body?: object): Promise<T> {
  const token = telegramToken();
  if (!token) throw new Error('TELEGRAM_BOT_TOKEN belum disediakan di Vercel.');
  const res = await fetch(`${API}/bot${token}/${method}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body ?? {}),
    signal: AbortSignal.timeout(8000), cache: 'no-store',
  });
  const data = await res.json().catch(() => ({ ok: false, description: `HTTP ${res.status}` }));
  if (!data.ok) throw new Error(data.description ?? 'Telegram error');
  return data.result as T;
}

export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Sends an HTML message to the linked group. Never throws: a Telegram problem must not block attendance. */
export async function notifyGroup(html: string) {
  try {
    const cfg = await getTelegramConfig();
    if (!cfg || !telegramToken()) return;
    await telegramCall('sendMessage', { chat_id: cfg.chatId, text: html, parse_mode: 'HTML', disable_web_page_preview: true });
  } catch (e) {
    console.error('Telegram notify failed:', (e as Error).message);
  }
}
