export type NavTab = 'chats' | 'stories' | 'calls' | 'archived';

export type ChatFilter = 'all' | 'unread' | 'personal' | 'groups' | 'channels' | 'bots';

export type ChatKind = 'direct' | 'group' | 'channel' | 'bot' | 'saved';

export type BubbleTheme = 'default' | 'ocean' | 'sunset' | 'emerald' | 'berry';

export type WallpaperStyle = 'doodle' | 'gradient' | 'solid';

export type DisappearingTimer = 'off' | '24h' | '7d';

export type MessageKind = 'text' | 'image' | 'document' | 'location' | 'voice' | 'poll';

export interface ReactionMap {
  [emoji: string]: string[]; // list of user IDs who reacted
}

export interface PollOption {
  id: string;
  text: string;
  voterIds: string[];
}

export interface PollData {
  question: string;
  allowMultiple: boolean;
  options: PollOption[];
}

export interface DocumentAttachment {
  fileName: string;
  fileSize: string;
  fileType: string;
}

export interface LocationAttachment {
  title: string;
  address: string;
  coords: string;
}

export interface VoiceAttachment {
  durationSec: number;
  waveform: number[]; // values 0.15..1
}

export interface ReplyRef {
  messageId: string;
  senderName: string;
  preview: string;
}

export interface ChatMessage {
  id: string;
  chatId: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  kind: MessageKind;
  text: string;
  timestamp: number;
  status: 'sent' | 'delivered' | 'read';
  edited?: boolean;
  forwardedFrom?: string;
  replyTo?: ReplyRef;
  reactions?: ReactionMap;
  imageUrl?: string;
  imageCaption?: string;
  document?: DocumentAttachment;
  location?: LocationAttachment;
  voice?: VoiceAttachment;
  poll?: PollData;
  views?: number; // for broadcast channels
}

export interface GroupMember {
  id: string;
  name: string;
  username: string;
  role: 'Admin' | 'Member';
  avatar?: string;
  online: boolean;
}

export interface Chat {
  id: string;
  kind: ChatKind;
  name: string;
  username: string;
  bio: string;
  avatarUrl?: string;
  avatarInitials: string;
  avatarGradient: string;
  online?: boolean;
  lastSeen?: string;
  verified?: boolean;
  e2eEncrypted?: boolean;
  pinned: boolean;
  muted: boolean;
  archived: boolean;
  unreadCount: number;
  pinnedMessageId?: string;
  bubbleTheme: BubbleTheme;
  disappearingTimer: DisappearingTimer;
  memberCount?: number;
  subscriberCount?: number;
  members?: GroupMember[];
  messages: ChatMessage[];
}

export interface StorySlide {
  id: string;
  imageUrl?: string;
  gradientBg?: string;
  caption: string;
  timestamp: number;
}

export interface StoryGroup {
  id: string;
  userId: string;
  chatId?: string;
  userName: string;
  username: string;
  avatarUrl?: string;
  avatarInitials: string;
  avatarGradient: string;
  online: boolean;
  seen: boolean;
  slides: StorySlide[];
}

export interface CallLog {
  id: string;
  chatId: string;
  contactName: string;
  avatarUrl?: string;
  avatarInitials: string;
  avatarGradient: string;
  type: 'voice' | 'video';
  direction: 'incoming' | 'outgoing' | 'missed';
  timestamp: number;
  durationSec: number;
}

export interface UserProfile {
  id: string;
  name: string;
  username: string;
  bio: string;
  avatarUrl?: string;
  statusText: string;
}

export interface AppSettings {
  theme: 'dark' | 'light';
  wallpaper: WallpaperStyle;
  soundEnabled: boolean;
}

export interface ASChatState {
  profile: UserProfile;
  settings: AppSettings;
  chats: Chat[];
  stories: StoryGroup[];
  calls: CallLog[];
  activeChatId: string;
}
