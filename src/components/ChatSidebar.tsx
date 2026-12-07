import React from 'react';
import {
  ArchiveRestore,
  BadgeCheck,
  BellOff,
  Bot,
  Lock,
  Moon,
  Phone,
  PhoneIncoming,
  PhoneMissed,
  PhoneOutgoing,
  Pin,
  Plus,
  Search,
  Settings,
  Sun,
  Video,
  X,
} from 'lucide-react';
import {
  CallLog,
  Chat,
  ChatFilter,
  NavTab,
  StoryGroup,
  UserProfile,
} from '../types/chat';
import {
  formatChatListTime,
  formatDuration,
  getChatLastTimestamp,
  getMessagePreview,
} from '../utils/chatLogic';
import { Avatar } from './Avatar';

interface ChatSidebarProps {
  activeTab: NavTab;
  chats: Chat[];
  activeChatId: string;
  onSelectChat: (chatId: string) => void;
  filter: ChatFilter;
  onChangeFilter: (f: ChatFilter) => void;
  searchQuery: string;
  onChangeSearch: (q: string) => void;
  stories: StoryGroup[];
  onOpenStory: (storyId: string) => void;
  onOpenAddStory: () => void;
  onOpenNewChat: () => void;
  calls: CallLog[];
  onStartCall: (chatId: string, type: 'voice' | 'video') => void;
  onToggleArchiveChat: (chatId: string) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onOpenSettings: () => void;
  profile: UserProfile;
}

const FOLDER_CHIPS: { id: ChatFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
  { id: 'personal', label: 'Personal' },
  { id: 'groups', label: 'Groups' },
  { id: 'channels', label: 'Channels' },
  { id: 'bots', label: 'Bots' },
];

export const ChatSidebar: React.FC<ChatSidebarProps> = ({
  activeTab,
  chats,
  activeChatId,
  onSelectChat,
  filter,
  onChangeFilter,
  searchQuery,
  onChangeSearch,
  stories,
  onOpenStory,
  onOpenAddStory,
  onOpenNewChat,
  calls,
  onStartCall,
  onToggleArchiveChat,
  theme,
  onToggleTheme,
  onOpenSettings,
  profile,
}) => {
  const headerTitle =
    activeTab === 'archived'
      ? 'Archived'
      : activeTab === 'calls'
        ? 'Calls'
        : activeTab === 'stories'
          ? 'Stories'
          : 'ASChat';

  const userInitials = profile.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <aside
      aria-label="Conversations Sidebar"
      className="flex flex-col w-full md:w-[340px] lg:w-[370px] shrink-0 h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800/90 overflow-hidden"
    >
      {/* Sidebar Header */}
      <div className="px-4 pt-4 pb-3 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="md:hidden w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600 to-cyan-500 flex items-center justify-center text-white font-display font-bold text-xs shrink-0">
            AS
          </div>
          <h1
            className={`font-display font-bold text-xl tracking-tight truncate ${
              activeTab === 'chats'
                ? 'bg-gradient-to-r from-indigo-500 to-cyan-400 bg-clip-text text-transparent'
                : 'text-slate-900 dark:text-slate-100'
            }`}
          >
            {headerTitle}
          </h1>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="md:hidden w-10 h-10 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open Settings"
            className="md:hidden w-10 h-10 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Settings className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onOpenNewChat}
            aria-label="New Chat, Group, or Channel"
            title="New Chat / Group / Channel"
            className="h-10 px-3 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm shadow-indigo-500/20 hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <Plus className="w-4 h-4" />
            <span>New</span>
          </button>
        </div>
      </div>

      {/* Chats & Archived Search + Filters */}
      {(activeTab === 'chats' || activeTab === 'archived') && (
        <div className="px-4 pb-2 space-y-2.5 shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onChangeSearch(e.target.value)}
              placeholder="Search chats, @usernames, messages..."
              aria-label="Search conversations"
              className="w-full h-10 pl-10 pr-9 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-transparent focus:border-indigo-500/60 dark:focus:border-cyan-400/60 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onChangeSearch('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {activeTab === 'chats' && (
            <div
              role="tablist"
              aria-label="Chat folders"
              className="flex flex-wrap items-center gap-1.5 pb-1"
            >
              {FOLDER_CHIPS.map((chip) => {
                const active = filter === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onChangeFilter(chip.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                      active
                        ? 'bg-gradient-to-r from-indigo-600 to-cyan-500 text-white shadow-sm'
                        : 'bg-slate-100 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Horizontal Active & Stories Strip (in Chats tab) */}
      {activeTab === 'chats' && (
        <div className="px-4 py-2.5 border-y border-slate-100 dark:border-slate-800/70 shrink-0">
          <div className="flex items-center gap-3 overflow-x-auto pb-1">
            {/* + Add Story button */}
            <button
              type="button"
              onClick={onOpenAddStory}
              aria-label="Add Story"
              className="flex flex-col items-center gap-1.5 shrink-0 group focus-visible:outline-none"
            >
              <div className="relative w-12 h-12 rounded-full flex items-center justify-center bg-slate-100 dark:bg-slate-800 border border-dashed border-indigo-400/70 dark:border-cyan-400/60 group-hover:border-indigo-500 transition-colors">
                <Avatar
                  src={profile.avatarUrl}
                  initials={userInitials}
                  gradient="from-indigo-600 to-cyan-500"
                  alt="Your Story"
                  size="md"
                />
                <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-gradient-to-r from-indigo-600 to-cyan-500 text-white flex items-center justify-center border-2 border-white dark:border-slate-900 shadow-sm">
                  <Plus className="w-3 h-3" />
                </span>
              </div>
              <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300 max-w-[56px] truncate">
                Add Story
              </span>
            </button>

            {stories.map((story) => (
              <button
                key={story.id}
                type="button"
                onClick={() => onOpenStory(story.id)}
                aria-label={`View story from ${story.userName}`}
                className="flex flex-col items-center gap-1.5 shrink-0 group focus-visible:outline-none"
              >
                <Avatar
                  src={story.avatarUrl}
                  initials={story.avatarInitials}
                  gradient={story.avatarGradient}
                  alt={story.userName}
                  size="md"
                  online={story.online}
                  storyRing={story.seen ? 'seen' : 'unseen'}
                />
                <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300 max-w-[60px] truncate group-hover:text-indigo-500 dark:group-hover:text-cyan-400 transition-colors">
                  {story.userName.split(' ')[0]}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Scrollable Sidebar Content */}
      <div className="flex-1 overflow-y-auto pb-20 md:pb-4">
        {/* CHATS OR ARCHIVED LIST */}
        {(activeTab === 'chats' || activeTab === 'archived') && (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/50">
            {chats.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  {activeTab === 'archived'
                    ? 'No archived conversations'
                    : 'No matching conversations'}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {searchQuery
                    ? 'Try a different search term or reset filters.'
                    : 'Start a new chat, group, or channel above.'}
                </p>
              </div>
            ) : (
              chats.map((chat) => {
                const isSelected = chat.id === activeChatId;
                const lastMsg = chat.messages[chat.messages.length - 1];
                const lastTime = formatChatListTime(getChatLastTimestamp(chat));
                const preview = getMessagePreview(lastMsg);

                return (
                  <div
                    key={chat.id}
                    className={`group relative flex items-center transition-colors ${
                      isSelected
                        ? 'bg-indigo-500/10 dark:bg-indigo-500/15'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectChat(chat.id)}
                      aria-label={`Open chat with ${chat.name}`}
                      className="flex-1 min-w-0 flex items-center gap-3 px-4 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cyan-400"
                    >
                      <Avatar
                        src={chat.avatarUrl}
                        initials={chat.avatarInitials}
                        gradient={chat.avatarGradient}
                        alt={chat.name}
                        size="md"
                        online={chat.online}
                      />

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100 truncate">
                              {chat.name}
                            </span>
                            {chat.verified && (
                              <BadgeCheck
                                aria-label="Verified"
                                className="w-3.5 h-3.5 text-cyan-500 shrink-0"
                              />
                            )}
                            {chat.e2eEncrypted && (
                              <Lock
                                aria-label="End-to-end encrypted"
                                className="w-3 h-3 text-emerald-500 shrink-0"
                              />
                            )}
                            {chat.kind === 'bot' && (
                              <Bot
                                aria-label="Bot"
                                className="w-3.5 h-3.5 text-indigo-400 shrink-0"
                              />
                            )}
                          </div>
                          <span className="font-mono-num text-[11px] text-slate-400 dark:text-slate-500 shrink-0">
                            {lastTime}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2 mt-1">
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {lastMsg?.senderId === 'me' ? (
                              <span className="text-indigo-500 dark:text-cyan-400 font-medium">
                                You:{' '}
                              </span>
                            ) : chat.kind === 'group' && lastMsg ? (
                              <span className="text-slate-700 dark:text-slate-300 font-medium">
                                {lastMsg.senderName.split(' ')[0]}:{' '}
                              </span>
                            ) : null}
                            {preview}
                          </p>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {chat.muted && (
                              <BellOff
                                aria-label="Muted"
                                className="w-3.5 h-3.5 text-slate-400"
                              />
                            )}
                            {chat.pinned && (
                              <Pin
                                aria-label="Pinned"
                                className="w-3.5 h-3.5 text-indigo-400"
                              />
                            )}
                            {chat.unreadCount > 0 && (
                              <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-gradient-to-r from-indigo-600 to-cyan-500 text-white font-mono-num text-[11px] font-semibold flex items-center justify-center">
                                {chat.unreadCount}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </button>

                    {activeTab === 'archived' && (
                      <button
                        type="button"
                        onClick={() => onToggleArchiveChat(chat.id)}
                        aria-label={`Unarchive ${chat.name}`}
                        title="Unarchive"
                        className="mr-3 p-2 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-slate-200/60 dark:hover:bg-slate-700/60"
                      >
                        <ArchiveRestore className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* STORIES DIRECTORY VIEW */}
        {activeTab === 'stories' && (
          <div className="p-4 space-y-4">
            <button
              type="button"
              onClick={onOpenAddStory}
              className="w-full flex items-center gap-3 p-3 rounded-2xl bg-slate-100/80 dark:bg-slate-800/60 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors text-left"
            >
              <div className="w-11 h-11 rounded-full bg-gradient-to-r from-indigo-600 to-cyan-500 text-white flex items-center justify-center shrink-0">
                <Plus className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Share a Story Update
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Post a quick status card visible to your contacts
                </p>
              </div>
            </button>

            <div className="space-y-1">
              <p className="px-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                Recent Stories ({stories.length})
              </p>
              {stories.map((story) => {
                const latest = story.slides[story.slides.length - 1];
                return (
                  <button
                    key={story.id}
                    type="button"
                    onClick={() => onOpenStory(story.id)}
                    className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors text-left"
                  >
                    <Avatar
                      src={story.avatarUrl}
                      initials={story.avatarInitials}
                      gradient={story.avatarGradient}
                      alt={story.userName}
                      size="md"
                      online={story.online}
                      storyRing={story.seen ? 'seen' : 'unseen'}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {story.userName}
                        </span>
                        <span className="font-mono-num text-[11px] text-slate-400">
                          {latest ? formatChatListTime(latest.timestamp) : ''}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {story.slides.length}{' '}
                        {story.slides.length === 1 ? 'update' : 'updates'} ·{' '}
                        {story.seen ? 'Viewed' : 'Unseen'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* CALLS HISTORY VIEW */}
        {activeTab === 'calls' && (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/50">
            {calls.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  No recent calls
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Start a voice or video call from any chat header.
                </p>
              </div>
            ) : (
              calls.map((call) => (
                <div
                  key={call.id}
                  className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar
                      src={call.avatarUrl}
                      initials={call.avatarInitials}
                      gradient={call.avatarGradient}
                      alt={call.contactName}
                      size="md"
                    />
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-semibold truncate ${
                          call.direction === 'missed'
                            ? 'text-rose-500'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {call.contactName}
                      </p>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {call.direction === 'incoming' && (
                          <PhoneIncoming className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        )}
                        {call.direction === 'outgoing' && (
                          <PhoneOutgoing className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                        )}
                        {call.direction === 'missed' && (
                          <PhoneMissed className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                        )}
                        <span className="capitalize">{call.direction}</span>
                        <span>·</span>
                        <span className="font-mono-num">
                          {call.durationSec > 0
                            ? formatDuration(call.durationSec)
                            : 'No answer'}
                        </span>
                        <span>·</span>
                        <span className="font-mono-num">
                          {formatChatListTime(call.timestamp)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onStartCall(call.chatId, call.type)}
                    aria-label={`Call ${call.contactName} back`}
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-indigo-500 dark:text-cyan-400 hover:bg-indigo-500/10 transition-colors shrink-0"
                  >
                    {call.type === 'video' ? (
                      <Video className="w-4 h-4" />
                    ) : (
                      <Phone className="w-4 h-4" />
                    )}
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
