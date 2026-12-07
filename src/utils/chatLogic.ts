import {
  ASChatState,
  BubbleTheme,
  Chat,
  ChatFilter,
  ChatMessage,
} from '../types/chat';

export const BUBBLE_THEME_CLASSES: Record<
  BubbleTheme,
  { name: string; swatch: string; outgoing: string; replyBorder: string }
> = {
  default: {
    name: 'Indigo Cyan',
    swatch: 'from-indigo-600 to-cyan-500',
    outgoing: 'bg-gradient-to-br from-indigo-600 to-cyan-600 text-white',
    replyBorder: 'bg-white/15',
  },
  ocean: {
    name: 'Ocean',
    swatch: 'from-blue-600 to-sky-400',
    outgoing: 'bg-gradient-to-br from-blue-600 to-sky-500 text-white',
    replyBorder: 'bg-white/15',
  },
  sunset: {
    name: 'Sunset',
    swatch: 'from-rose-500 to-amber-500',
    outgoing: 'bg-gradient-to-br from-rose-600 to-amber-500 text-white',
    replyBorder: 'bg-white/15',
  },
  emerald: {
    name: 'Emerald',
    swatch: 'from-emerald-600 to-teal-400',
    outgoing: 'bg-gradient-to-br from-emerald-600 to-teal-500 text-white',
    replyBorder: 'bg-white/15',
  },
  berry: {
    name: 'Berry',
    swatch: 'from-fuchsia-600 to-violet-500',
    outgoing: 'bg-gradient-to-br from-fuchsia-600 to-violet-600 text-white',
    replyBorder: 'bg-white/15',
  },
};

export interface BotCommandSpec {
  command: string;
  description: string;
  usage: string;
}

export const BOT_COMMANDS: BotCommandSpec[] = [
  { command: '/help', description: 'List available assistant commands', usage: '/help' },
  { command: '/weather', description: 'Current studio & city forecast', usage: '/weather [city]' },
  { command: '/quote', description: 'Inspiring design & craft quote', usage: '/quote' },
  { command: '/time', description: 'Local time & UTC reference', usage: '/time' },
  { command: '/ping', description: 'Check assistant responsiveness', usage: '/ping' },
];

export function getChatLastTimestamp(chat: Chat): number {
  if (chat.messages.length === 0) return 0;
  return chat.messages[chat.messages.length - 1].timestamp;
}

export function getMessagePreview(msg?: ChatMessage): string {
  if (!msg) return 'No messages yet';
  switch (msg.kind) {
    case 'image':
      return msg.imageCaption ? `Photo: ${msg.imageCaption}` : 'Photo';
    case 'document':
      return `File: ${msg.document?.fileName ?? 'Document'}`;
    case 'location':
      return `Location: ${msg.location?.title ?? 'Shared location'}`;
    case 'voice':
      return `Voice note (${formatDuration(msg.voice?.durationSec ?? 0)})`;
    case 'poll':
      return `Poll: ${msg.poll?.question ?? 'Untitled poll'}`;
    default:
      return msg.text;
  }
}

export function filterAndSortChats(
  chats: Chat[],
  options: {
    archived: boolean;
    filter: ChatFilter;
    searchQuery: string;
  }
): Chat[] {
  const q = options.searchQuery.trim().toLowerCase();

  return chats
    .filter((chat) => chat.archived === options.archived)
    .filter((chat) => {
      if (options.archived) return true;
      switch (options.filter) {
        case 'unread':
          return chat.unreadCount > 0;
        case 'personal':
          return chat.kind === 'direct' || chat.kind === 'saved';
        case 'groups':
          return chat.kind === 'group';
        case 'channels':
          return chat.kind === 'channel';
        case 'bots':
          return chat.kind === 'bot';
        default:
          return true;
      }
    })
    .filter((chat) => {
      if (!q) return true;
      if (chat.name.toLowerCase().includes(q)) return true;
      if (chat.username.toLowerCase().includes(q)) return true;
      return chat.messages.some((m) => {
        const preview = getMessagePreview(m).toLowerCase();
        return preview.includes(q) || m.text.toLowerCase().includes(q);
      });
    })
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return getChatLastTimestamp(b) - getChatLastTimestamp(a);
    });
}

export function getTotalUnreadCount(chats: Chat[]): number {
  return chats
    .filter((c) => !c.archived)
    .reduce((sum, c) => sum + c.unreadCount, 0);
}

export function searchMessagesInChat(messages: ChatMessage[], query: string): string[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return messages
    .filter((m) => {
      if (m.text.toLowerCase().includes(q)) return true;
      if (m.imageCaption?.toLowerCase().includes(q)) return true;
      if (m.document?.fileName.toLowerCase().includes(q)) return true;
      if (m.location?.title.toLowerCase().includes(q)) return true;
      if (m.poll?.question.toLowerCase().includes(q)) return true;
      return false;
    })
    .map((m) => m.id);
}

export function toggleMessageReaction(
  message: ChatMessage,
  emoji: string,
  userId: string
): ChatMessage {
  const current = message.reactions ? { ...message.reactions } : {};
  const existingUsers = current[emoji] ?? [];
  const hasReacted = existingUsers.includes(userId);
  const updatedUsers = hasReacted
    ? existingUsers.filter((id) => id !== userId)
    : [...existingUsers, userId];

  if (updatedUsers.length === 0) {
    delete current[emoji];
  } else {
    current[emoji] = updatedUsers;
  }

  return {
    ...message,
    reactions: current,
  };
}

export function togglePollVote(
  message: ChatMessage,
  optionId: string,
  userId: string
): ChatMessage {
  if (!message.poll) return message;
  const { allowMultiple, options } = message.poll;

  const updatedOptions = options.map((opt) => {
    const alreadyVoted = opt.voterIds.includes(userId);
    if (opt.id === optionId) {
      return {
        ...opt,
        voterIds: alreadyVoted
          ? opt.voterIds.filter((id) => id !== userId)
          : [...opt.voterIds, userId],
      };
    }
    if (!allowMultiple && alreadyVoted) {
      return {
        ...opt,
        voterIds: opt.voterIds.filter((id) => id !== userId),
      };
    }
    return opt;
  });

  return {
    ...message,
    poll: {
      ...message.poll,
      options: updatedOptions,
    },
  };
}

export function getPollMetrics(options: { id: string; voterIds: string[] }[]): {
  totalVotes: number;
  percentages: Record<string, number>;
} {
  const totalVotes = options.reduce((acc, opt) => acc + opt.voterIds.length, 0);
  const percentages: Record<string, number> = {};
  for (const opt of options) {
    percentages[opt.id] =
      totalVotes === 0 ? 0 : Math.round((opt.voterIds.length / totalVotes) * 100);
  }
  return { totalVotes, percentages };
}

export function generateBotReply(input: string, now = new Date()): string {
  const trimmed = input.trim();
  const [rawCmd, ...args] = trimmed.split(/\s+/);
  const cmd = rawCmd.toLowerCase();

  switch (cmd) {
    case '/help':
      return [
        'Here are the commands I understand:',
        '• /help — Show this command directory',
        '• /weather [city] — Local conditions & forecast',
        '• /quote — Curated design & engineering wisdom',
        '• /time — Current local & UTC timestamp',
        '• /ping — Quick status check',
      ].join('\n');
    case '/weather': {
      const city = args.join(' ').trim() || 'San Francisco';
      return `Weather in ${city}: 64°F (18°C), clear coastal breeze, 52% humidity. Golden hour light expected at 5:48 PM.`;
    }
    case '/quote':
      return '"Simplicity is about subtracting the obvious and adding the meaningful." — John Maeda';
    case '/time': {
      const localStr = now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      });
      const utcStr = now.toISOString().slice(11, 16) + ' UTC';
      return `Current time: ${localStr} (${utcStr})`;
    }
    case '/ping':
      return 'Pong! All ASChat messaging channels are responsive and encrypted.';
    default:
      if (trimmed.startsWith('/')) {
        return `Unknown command "${rawCmd}". Type /help to see available commands.`;
      }
      return `Got it: "${trimmed}". Try typing /help or /weather to run an interactive command.`;
  }
}

export function generateContextualAutoReply(chat: Chat, incomingText: string): string {
  const lower = incomingText.toLowerCase();
  if (lower.includes('👍')) {
    return 'Sounds great! Let me know if you need anything else.';
  }
  if (lower.includes('?') || lower.includes('when') || lower.includes('time')) {
    return 'Let’s aim for 3:30 PM today — works nicely on my end.';
  }
  if (lower.includes('photo') || lower.includes('pic') || lower.includes('look')) {
    return 'Love how crisp that turned out! Saving a copy to our shared folder.';
  }
  if (chat.kind === 'group') {
    return 'Noted on the timeline — I will update the design spec right after standup.';
  }
  return `Thanks for the update! Reviewing "${incomingText.slice(0, 48)}${incomingText.length > 48 ? '...' : ''}" now.`;
}

export function formatMessageTime(ts: number): string {
  const date = new Date(ts);
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatChatListTime(ts: number, nowTs = Date.now()): string {
  if (!ts) return '';
  const diffMs = nowTs - ts;
  const oneDay = 24 * 60 * 60 * 1000;
  if (diffMs < oneDay && new Date(ts).getDate() === new Date(nowTs).getDate()) {
    return formatMessageTime(ts);
  }
  if (diffMs < 7 * oneDay) {
    return new Date(ts).toLocaleDateString('en-US', { weekday: 'short' });
  }
  return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const STORAGE_KEY = 'aschat_state_v1';

export function loadStateFromStorage(fallback: ASChatState): ASChatState {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<ASChatState>;
    if (!parsed || !Array.isArray(parsed.chats) || !parsed.profile || !parsed.settings) {
      return fallback;
    }
    return {
      profile: parsed.profile,
      settings: parsed.settings,
      chats: parsed.chats,
      stories: Array.isArray(parsed.stories) ? parsed.stories : fallback.stories,
      calls: Array.isArray(parsed.calls) ? parsed.calls : fallback.calls,
      activeChatId: parsed.activeChatId || parsed.chats[0]?.id || fallback.activeChatId,
    };
  } catch {
    return fallback;
  }
}

export function saveStateToStorage(state: ASChatState): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearStoredState(): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}
