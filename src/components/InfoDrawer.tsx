import React, { useState } from 'react';
import {
  Archive,
  ArchiveRestore,
  BadgeCheck,
  Bell,
  BellOff,
  Check,
  Clock,
  Lock,
  Palette,
  Pin,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { BubbleTheme, Chat, DisappearingTimer } from '../types/chat';
import { BUBBLE_THEME_CLASSES, getMessagePreview } from '../utils/chatLogic';
import { Avatar } from './Avatar';

interface InfoDrawerProps {
  chat: Chat;
  onClose: () => void;
  onChangeBubbleTheme: (theme: BubbleTheme) => void;
  onToggleMute: () => void;
  onChangeDisappearingTimer: (timer: DisappearingTimer) => void;
  onToggleArchive: () => void;
  onTogglePinChat: () => void;
  onClearHistory: () => void;
  onOpenLightbox: (url: string, caption?: string) => void;
}

const BUBBLE_THEMES: BubbleTheme[] = [
  'default',
  'ocean',
  'sunset',
  'emerald',
  'berry',
];

const TIMER_OPTIONS: { id: DisappearingTimer; label: string }[] = [
  { id: 'off', label: 'Off' },
  { id: '24h', label: '24 hours' },
  { id: '7d', label: '7 days' },
];

export const InfoDrawer: React.FC<InfoDrawerProps> = ({
  chat,
  onClose,
  onChangeBubbleTheme,
  onToggleMute,
  onChangeDisappearingTimer,
  onToggleArchive,
  onTogglePinChat,
  onClearHistory,
  onOpenLightbox,
}) => {
  const [confirmClear, setConfirmClear] = useState(false);

  const sharedMedia = chat.messages.filter(
    (m) => m.kind === 'image' && Boolean(m.imageUrl)
  );
  const pinnedMsg = chat.messages.find((m) => m.id === chat.pinnedMessageId);

  return (
    <aside
      aria-label="Conversation Details and Theme"
      className="fixed inset-0 z-40 lg:static lg:inset-auto lg:z-10 w-full lg:w-[320px] xl:w-[340px] shrink-0 h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800/90 flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0">
        <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100">
          {chat.kind === 'group'
            ? 'Group Info'
            : chat.kind === 'channel'
              ? 'Channel Info'
              : 'Contact Info'}
        </h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close info drawer"
          className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {/* Profile Identity */}
        <div className="flex flex-col items-center text-center pt-1 pb-2">
          <Avatar
            src={chat.avatarUrl}
            initials={chat.avatarInitials}
            gradient={chat.avatarGradient}
            alt={chat.name}
            size="xl"
            online={chat.online}
          />
          <div className="flex items-center gap-1.5 mt-3">
            <h4 className="font-display font-bold text-base text-slate-900 dark:text-slate-100">
              {chat.name}
            </h4>
            {chat.verified && <BadgeCheck className="w-4 h-4 text-cyan-500" />}
            {chat.e2eEncrypted && <Lock className="w-3.5 h-3.5 text-emerald-500" />}
          </div>
          <p className="font-mono-num text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {chat.username}
          </p>
        </div>

        {/* About / Bio */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
            About
          </p>
          <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
            {chat.bio || 'No bio provided.'}
          </p>
        </div>

        {/* Chat Bubble Theme Picker */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2.5">
            <Palette className="w-3.5 h-3.5" />
            <span>Chat Bubble Theme</span>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {BUBBLE_THEMES.map((t) => {
              const info = BUBBLE_THEME_CLASSES[t];
              const active = chat.bubbleTheme === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => onChangeBubbleTheme(t)}
                  aria-label={`Select ${info.name} bubble theme`}
                  title={info.name}
                  className={`h-9 rounded-xl bg-gradient-to-br ${info.swatch} flex items-center justify-center text-white transition-transform hover:scale-105 ${
                    active ? 'ring-2 ring-offset-2 ring-cyan-400 dark:ring-offset-slate-900' : ''
                  }`}
                >
                  {active && <Check className="w-4 h-4" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Conversation Controls */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-2">
          {/* Mute Notifications */}
          <button
            type="button"
            onClick={onToggleMute}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <span className="flex items-center gap-2.5 text-xs font-medium text-slate-700 dark:text-slate-200">
              {chat.muted ? (
                <BellOff className="w-4 h-4 text-amber-500" />
              ) : (
                <Bell className="w-4 h-4 text-indigo-500 dark:text-cyan-400" />
              )}
              <span>Mute Notifications</span>
            </span>
            <span
              className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center ${
                chat.muted ? 'bg-indigo-600 justify-end' : 'bg-slate-300 dark:bg-slate-700 justify-start'
              }`}
            >
              <span className="w-4 h-4 rounded-full bg-white shadow-xs" />
            </span>
          </button>

          {/* Disappearing Messages Timer */}
          <div className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200">
              <Clock className="w-4 h-4 text-indigo-500 dark:text-cyan-400" />
              <span>Disappearing Messages</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {TIMER_OPTIONS.map((opt) => {
                const active = chat.disappearingTimer === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeDisappearingTimer(opt.id)}
                    className={`py-1.5 rounded-lg text-[11px] font-medium transition-colors ${
                      active
                        ? 'bg-gradient-to-r from-indigo-600 to-cyan-500 text-white'
                        : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pin & Archive Toggles */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onTogglePinChat}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors"
            >
              <Pin className="w-3.5 h-3.5" />
              <span>{chat.pinned ? 'Unpin Chat' : 'Pin Chat'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleArchive}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors"
            >
              {chat.archived ? (
                <>
                  <ArchiveRestore className="w-3.5 h-3.5" />
                  <span>Unarchive</span>
                </>
              ) : (
                <>
                  <Archive className="w-3.5 h-3.5" />
                  <span>Archive</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Pinned Message Preview */}
        {pinnedMsg && (
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
              Pinned Message
            </p>
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-700 dark:text-slate-300">
              <p className="font-semibold text-indigo-500 dark:text-cyan-400 mb-0.5">
                {pinnedMsg.senderName}
              </p>
              <p className="line-clamp-2">{getMessagePreview(pinnedMsg)}</p>
            </div>
          </div>
        )}

        {/* Group Members List */}
        {chat.members && chat.members.length > 0 && (
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80">
            <div className="flex items-center justify-between mb-2">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <Users className="w-3.5 h-3.5" />
                <span>Members ({chat.memberCount ?? chat.members.length})</span>
              </span>
            </div>
            <div className="space-y-1.5">
              {chat.members.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between gap-2 py-1"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Avatar
                      src={member.avatar}
                      initials={member.name
                        .split(' ')
                        .map((p) => p[0])
                        .join('')
                        .slice(0, 2)}
                      gradient="from-indigo-500 to-cyan-500"
                      alt={member.name}
                      size="xs"
                      online={member.online}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                        {member.name}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate">
                        {member.username}
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] text-slate-400 shrink-0">
                    {member.role}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Shared Media Thumbnail Grid */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
            Shared Media ({sharedMedia.length})
          </p>
          {sharedMedia.length === 0 ? (
            <p className="text-xs text-slate-400">No shared photos yet.</p>
          ) : (
            <div className="grid grid-cols-3 gap-1.5">
              {sharedMedia.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onOpenLightbox(m.imageUrl!, m.imageCaption)}
                  aria-label="Open shared image"
                  className="aspect-square rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-800 hover:opacity-90 transition-opacity"
                >
                  <img
                    src={m.imageUrl}
                    alt={m.imageCaption || 'Shared media'}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Clear Chat History */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 pb-4">
          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-500/10 hover:bg-rose-500/15 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Chat History</span>
            </button>
          ) : (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 space-y-2">
              <p className="text-xs text-rose-600 dark:text-rose-300 font-medium text-center">
                Delete all messages in this chat?
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClearHistory();
                    setConfirmClear(false);
                  }}
                  className="py-1.5 rounded-lg text-xs font-semibold bg-rose-600 text-white hover:bg-rose-500"
                >
                  Confirm Clear
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
