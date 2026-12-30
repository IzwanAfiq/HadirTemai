import { NextResponse } from 'next/server';
import { apiSession } from '@/lib/auth';
import { getTelegramConfig, saveTelegramConfig, telegramCall, telegramToken, esc } from '@/lib/telegram';

type Chat = { id: number; title?: string; type: string };
type Update = { message?: { chat: Chat }; my_chat_member?: { chat: Chat }; channel_post?: { chat: Chat } };

export async function GET() {
  if (!(await apiSession(true))) return NextResponse.json({ error: 'Akses admin sahaja.' }, { status: 403 });
  const tokenSet = !!telegramToken();
  let bot: string | null = null;
  if (tokenSet) {
    try { bot = (await telegramCall<{ username: string }>('getMe')).username; } catch { bot = null; }
  }
  return NextResponse.json({ tokenSet, bot, config: await getTelegramConfig() });
}

export async function POST(req: Request) {
  if (!(await apiSession(true))) return NextResponse.json({ error: 'Akses admin sahaja.' }, { status: 403 });
  const b = await req.json().catch(() => ({}));
  try {
    if (b.action === 'find') {
      // Groups the bot was added to or saw a message in during the last 24 hours.
      const updates = await telegramCall<Update[]>('getUpdates', { allowed_updates: ['message', 'my_chat_member', 'channel_post'] });
      const chats = new Map<string, { chatId: string; title: string }>();
      for (const u of updates) {
        const c = u.message?.chat ?? u.my_chat_member?.chat ?? u.channel_post?.chat;
        if (c && c.type !== 'private') chats.set(String(c.id), { chatId: String(c.id), title: c.title ?? String(c.id) });
      }
      return NextResponse.json({ chats: [...chats.values()] });
    }
    if (b.action === 'save') {
      const chatId = String(b.chatId ?? '');
      if (!/^-?\d+$/.test(chatId)) return NextResponse.json({ error: 'ID kumpulan tidak sah.' }, { status: 400 });
      const title = String(b.title ?? chatId).slice(0, 120);
      await telegramCall('sendMessage', { chat_id: chatId, parse_mode: 'HTML', text: `✅ <b>HadirTemai</b> disambungkan ke kumpulan ini.\nLaporan <b>Tidak hadir</b> guru akan dihantar ke sini.` });
      await saveTelegramConfig({ chatId, title });
      return NextResponse.json({ ok: true });
    }
    if (b.action === 'test') {
      const cfg = await getTelegramConfig();
      if (!cfg) return NextResponse.json({ error: 'Tiada kumpulan disambungkan.' }, { status: 400 });
      await telegramCall('sendMessage', { chat_id: cfg.chatId, parse_mode: 'HTML', text: `🔔 Mesej ujian daripada <b>HadirTemai</b> (${esc(cfg.title)}).` });
      return NextResponse.json({ ok: true });
    }
    if (b.action === 'remove') {
      await saveTelegramConfig(null);
      return NextResponse.json({ ok: true });
    }
  } catch (e) {
    return NextResponse.json({ error: `Telegram: ${(e as Error).message}` }, { status: 502 });
  }
  return NextResponse.json({ error: 'Tindakan tidak sah.' }, { status: 400 });
}
