import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  BarChart2,
  Bell,
  BellOff,
  Bot,
  ChevronDown,
  ChevronUp,
  Clock,
  FileText,
  Image as ImageIcon,
  Info,
  Lock,
  MapPin,
  Mic,
  Paperclip,
  Phone,
  Pin,
  Search,
  Send,
  Smile,
  ThumbsUp,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import { Chat, ChatMessage, WallpaperStyle } from '../types/chat';
import {
  BOT_COMMANDS,
  formatDuration,
  getMessagePreview,
  searchMessagesInChat,
} from '../utils/chatLogic';
import { IMG_ALPINE, IMG_TOKYO } from '../data/demoData';
import { Avatar } from './Avatar';
import { MessageBubble } from './MessageBubble';

interface ChatStageProps {
  chat: Chat;
  theme: 'dark' | 'light';
  wallpaper: WallpaperStyle;
  isTyping: boolean;
  onBackMobile: () => void;
  onToggleInfoDrawer: () => void;
  isInfoOpen: boolean;
  onStartCall: (type: 'voice' | 'video') => void;
  onToggleMute: () => void;
  onSendMessage: (
    payload:
      | { kind: 'text'; text: string; replyTo?: ChatMessage['replyTo'] }
      | { kind: 'image'; imageUrl: string; imageCaption?: string }
      | { kind: 'document'; fileName: string; fileSize: string; fileType: string }
      | { kind: 'location'; title: string; address: string; coords: string }
      | { kind: 'voice'; durationSec: number; waveform: number[] }
  ) => void;
  onEditMessage: (messageId: string, newText: string) => void;
  onDeleteMessage: (messageId: string) => void;
  onReactMessage: (messageId: string, emoji: string) => void;
  onPinMessage: (messageId: string) => void;
  onUnpinMessage: () => void;
  onForwardMessage: (message: ChatMessage) => void;
  onVotePoll: (messageId: string, optionId: string) => void;
  onOpenPollModal: () => void;
  onOpenLightbox: (url: string, caption?: string) => void;
  onCopyToast: (msg: string) => void;
}

const EMOJI_CATEGORIES = [
  {
    label: 'Smileys',
    emojis: ['😀', '😄', '😂', '🥰', '😎', '🤔', '😮', '🥹', '🥳', '😴'],
  },
  {
    label: 'Gestures & Hearts',
    emojis: ['👍', '👏', '🙌', '🙏', '❤️', '🧡', '💙', '🔥', '✨', '🚀'],
  },
  {
    label: 'Work & Places',
    emojis: ['☕', '📸', '🎨', '🎧', '📍', '💻', '📝', '🎉', '🌧️', '☀️'],
  },
];

export const ChatStage: React.FC<ChatStageProps> = ({
  chat,
  theme,
  wallpaper,
  isTyping,
  onBackMobile,
  onToggleInfoDrawer,
  isInfoOpen,
  onStartCall,
  onToggleMute,
  onSendMessage,
  onEditMessage,
  onDeleteMessage,
  onReactMessage,
  onPinMessage,
  onUnpinMessage,
  onForwardMessage,
  onVotePoll,
  onOpenPollModal,
  onOpenLightbox,
  onCopyToast,
}) => {
  const [inputText, setInputText] = useState('');
  const [replyTarget, setReplyTarget] = useState<ChatMessage | null>(null);
  const [editingTarget, setEditingTarget] = useState<ChatMessage | null>(null);
  const [openMenuMsgId, setOpenMenuMsgId] = useState<string | null>(null);
  const [highlightedMsgId, setHighlightedMsgId] = useState<string | null>(null);

  const [inChatSearchOpen, setInChatSearchOpen] = useState(false);
  const [inChatQuery, setInChatQuery] = useState('');
  const [activeMatchIdx, setActiveMatchIdx] = useState(0);

  const [emojiOpen, setEmojiOpen] = useState(false);
  const [attachOpen, setAttachOpen] = useState(false);

  // Voice Note Recorder State
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [recordBars, setRecordBars] = useState<number[]>([
    0.35, 0.6, 0.45, 0.8, 0.55, 0.7, 0.4, 0.9, 0.5, 0.65, 0.75, 0.45,
  ]);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const docInputRef = useRef<HTMLInputElement | null>(null);

  // Reset local composer state when switching chats
  useEffect(() => {
    setOpenMenuMsgId(null);
    setReplyTarget(null);
    setEditingTarget(null);
    setEmojiOpen(false);
    setAttachOpen(false);
    setInChatSearchOpen(false);
    setInChatQuery('');
    setIsRecordingVoice(false);
    setRecordSeconds(0);
  }, [chat.id]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chat.messages.length, chat.id, isTyping]);

  // Voice note recording timer + animated waveform
  useEffect(() => {
    if (!isRecordingVoice) return;
    const timer = window.setInterval(() => {
      setRecordSeconds((s) => s + 1);
      setRecordBars((prev) =>
        prev.map(() => Number((0.25 + Math.random() * 0.75).toFixed(2)))
      );
    }, 500);
    return () => window.clearInterval(timer);
  }, [isRecordingVoice]);

  const searchMatches = useMemo(
    () => searchMessagesInChat(chat.messages, inChatQuery),
    [chat.messages, inChatQuery]
  );

  useEffect(() => {
    setActiveMatchIdx(0);
    if (searchMatches.length > 0) {
      jumpToMessage(searchMatches[0]);
    }
  }, [inChatQuery, searchMatches.length]);

  const pinnedMessage = useMemo(
    () => chat.messages.find((m) => m.id === chat.pinnedMessageId),
    [chat.messages, chat.pinnedMessageId]
  );

  const botSuggestions = useMemo(() => {
    if (chat.kind !== 'bot' || !inputText.startsWith('/')) return [];
    const term = inputText.trim().toLowerCase();
    return BOT_COMMANDS.filter((c) => c.command.startsWith(term));
  }, [chat.kind, inputText]);

  const jumpToMessage = (messageId: string) => {
    const el = document.getElementById(`msg-${messageId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setHighlightedMsgId(messageId);
      window.setTimeout(() => {
        setHighlightedMsgId((cur) => (cur === messageId ? null : cur));
      }, 1700);
    }
  };

  const handleCycleMatch = (dir: 1 | -1) => {
    if (searchMatches.length === 0) return;
    const next =
      (activeMatchIdx + dir + searchMatches.length) % searchMatches.length;
    setActiveMatchIdx(next);
    jumpToMessage(searchMatches[next]);
  };

  const adjustTextareaHeight = (el: HTMLTextAreaElement) => {
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 130)}px`;
  };

  const handleSubmitText = () => {
    const trimmed = inputText.trim();
    if (!trimmed) return;

    if (editingTarget) {
      onEditMessage(editingTarget.id, trimmed);
      setEditingTarget(null);
      setInputText('');
      if (textareaRef.current) textareaRef.current.style.height = 'auto';
      return;
    }

    onSendMessage({
      kind: 'text',
      text: trimmed,
      replyTo: replyTarget
        ? {
            messageId: replyTarget.id,
            senderName: replyTarget.senderName,
            preview: getMessagePreview(replyTarget),
          }
        : undefined,
    });
    setReplyTarget(null);
    setInputText('');
    setEmojiOpen(false);
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  const handlePhotoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onSendMessage({
          kind: 'image',
          imageUrl: reader.result,
          imageCaption: file.name.replace(/\.[^.]+$/, ''),
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
    setAttachOpen(false);
  };

  const handleDocFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const kb = Math.max(1, Math.round(file.size / 1024));
    const sizeStr = kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;
    onSendMessage({
      kind: 'document',
      fileName: file.name,
      fileSize: sizeStr,
      fileType: file.type || 'Attachment',
    });
    e.target.value = '';
    setAttachOpen(false);
  };

  const sendVoiceNote = () => {
    const duration = Math.max(2, Math.round(recordSeconds * 0.5) || 3);
    onSendMessage({
      kind: 'voice',
      durationSec: duration,
      waveform: recordBars.slice(0, 18).length >= 12
        ? recordBars
        : [...recordBars, 0.55, 0.72, 0.4, 0.85, 0.6, 0.42],
    });
    setIsRecordingVoice(false);
    setRecordSeconds(0);
  };

  const wallpaperClass =
    wallpaper === 'doodle'
      ? theme === 'dark'
        ? 'wallpaper-doodle-dark'
        : 'wallpaper-doodle-light'
      : wallpaper === 'gradient'
        ? theme === 'dark'
          ? 'wallpaper-gradient-dark'
          : 'wallpaper-gradient-light'
        : theme === 'dark'
          ? 'bg-slate-950'
          : 'bg-slate-100';

  const subtitleText =
    chat.kind === 'channel'
      ? `${(chat.subscriberCount ?? 1200).toLocaleString()} subscribers`
      : chat.kind === 'group'
        ? `${chat.memberCount ?? chat.members?.length ?? 4} members`
        : chat.kind === 'bot'
          ? 'bot · type / for commands'
          : chat.kind === 'saved'
            ? 'private encrypted notes'
            : chat.online
              ? 'online'
              : chat.lastSeen || 'last seen recently';

  return (
    <main
      aria-label="Active Chat Stage"
      onClick={() => {
        if (openMenuMsgId) setOpenMenuMsgId(null);
      }}
      className="flex-1 flex flex-col min-w-0 h-full bg-slate-50 dark:bg-slate-950 relative overflow-hidden"
    >
      {/* Chat Header */}
      <header className="h-16 px-3 sm:px-5 flex items-center justify-between gap-3 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800/90 shrink-0 z-20">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBackMobile}
            aria-label="Back to chat list"
            className="md:hidden w-10 h-10 -ml-1 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={onToggleInfoDrawer}
            aria-label={`View details for ${chat.name}`}
            className="flex items-center gap-3 min-w-0 text-left rounded-xl py-1 pr-2 hover:bg-slate-100/70 dark:hover:bg-slate-800/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <Avatar
              src={chat.avatarUrl}
              initials={chat.avatarInitials}
              gradient={chat.avatarGradient}
              alt={chat.name}
              size="sm"
              online={chat.online}
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <h2 className="font-display font-semibold text-sm sm:text-[15px] text-slate-900 dark:text-slate-100 truncate">
                  {chat.name}
                </h2>
                {chat.verified && (
                  <BadgeCheck className="w-4 h-4 text-cyan-500 shrink-0" />
                )}
                {chat.e2eEncrypted && (
                  <Lock className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                )}
                {chat.kind === 'bot' && (
                  <Bot className="w-4 h-4 text-indigo-400 shrink-0" />
                )}
              </div>
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                <span className={chat.online ? 'text-emerald-500 font-medium' : ''}>
                  {isTyping ? 'typing...' : subtitleText}
                </span>
                {chat.disappearingTimer !== 'off' && (
                  <>
                    <span>·</span>
                    <span className="inline-flex items-center gap-0.5 text-indigo-500 dark:text-cyan-400">
                      <Clock className="w-3 h-3" />
                      {chat.disappearingTimer}
                    </span>
                  </>
                )}
              </div>
            </div>
          </button>
        </div>

        {/* Header Action Buttons */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setInChatSearchOpen((o) => !o)}
            aria-label="Search in chat"
            title="Search in chat"
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
              inChatSearchOpen
                ? 'bg-indigo-500/15 text-indigo-600 dark:text-cyan-400'
                : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Search className="w-4 h-4" />
          </button>

          {chat.kind !== 'channel' && chat.kind !== 'saved' && (
            <>
              <button
                type="button"
                onClick={() => onStartCall('voice')}
                aria-label="Start voice call"
                title="Voice Call"
                className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
              >
                <Phone className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onStartCall('video')}
                aria-label="Start video call"
                title="Video Call"
                className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
              >
                <Video className="w-4 h-4" />
              </button>
            </>
          )}

          <button
            type="button"
            onClick={onToggleInfoDrawer}
            aria-label="Toggle info drawer"
            title="Conversation Info"
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
              isInfoOpen
                ? 'bg-indigo-500/15 text-indigo-600 dark:text-cyan-400'
                : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Info className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Collapsible In-Chat Search Bar */}
      {inChatSearchOpen && (
        <div className="px-4 py-2 bg-white/95 dark:bg-slate-900/95 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2 shrink-0 z-10">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            autoFocus
            value={inChatQuery}
            onChange={(e) => setInChatQuery(e.target.value)}
            placeholder="Find messages in this chat..."
            aria-label="Search messages in active chat"
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
          />
          {inChatQuery && (
            <span className="font-mono-num text-xs text-slate-500 dark:text-slate-400 shrink-0">
              {searchMatches.length === 0
                ? '0 matches'
                : `${activeMatchIdx + 1} of ${searchMatches.length}`}
            </span>
          )}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              disabled={searchMatches.length === 0}
              onClick={() => handleCycleMatch(-1)}
              aria-label="Previous match"
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={searchMatches.length === 0}
              onClick={() => handleCycleMatch(1)}
              aria-label="Next match"
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setInChatSearchOpen(false);
                setInChatQuery('');
              }}
              aria-label="Close in-chat search"
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Pinned Message Banner */}
      {pinnedMessage && (
        <div className="px-4 py-2 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between gap-3 shrink-0 z-10">
          <button
            type="button"
            onClick={() => jumpToMessage(pinnedMessage.id)}
            className="flex items-center gap-2.5 min-w-0 text-left flex-1 group"
          >
            <div className="w-7 h-7 rounded-lg bg-indigo-500/15 text-indigo-500 dark:text-cyan-400 flex items-center justify-center shrink-0">
              <Pin className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-indigo-600 dark:text-cyan-400">
                Pinned Message
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300 truncate group-hover:underline">
                {getMessagePreview(pinnedMessage)}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={onUnpinMessage}
            aria-label="Unpin message"
            title="Unpin"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Scrollable Message Area */}
      <div
        className={`flex-1 overflow-y-auto px-3 sm:px-6 py-4 space-y-3 ${wallpaperClass}`}
      >
        {chat.e2eEncrypted && (
          <div className="flex justify-center my-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 dark:bg-slate-900/80 border border-slate-200/70 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300 shadow-xs">
              <Lock className="w-3 h-3 text-emerald-500 shrink-0" />
              <span>Messages in this chat are end-to-end encrypted</span>
            </div>
          </div>
        )}

        {chat.messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-6 py-12">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-600/20 to-cyan-500/20 text-indigo-500 dark:text-cyan-400 flex items-center justify-center mb-3">
              <Smile className="w-7 h-7" />
            </div>
            <p className="font-display font-semibold text-base text-slate-800 dark:text-slate-200">
              Start the conversation with {chat.name}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xs">
              Send a message, voice note, photo, or poll below.
            </p>
          </div>
        ) : (
          chat.messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              chatKind={chat.kind}
              bubbleTheme={chat.bubbleTheme}
              isOwn={msg.senderId === 'me'}
              isPinned={chat.pinnedMessageId === msg.id}
              isHighlighted={highlightedMsgId === msg.id}
              isSearchMatch={searchMatches.includes(msg.id)}
              searchQuery={inChatQuery}
              isMenuOpen={openMenuMsgId === msg.id}
              onToggleMenu={() =>
                setOpenMenuMsgId((cur) => (cur === msg.id ? null : msg.id))
              }
              onCloseMenu={() => setOpenMenuMsgId(null)}
              onReact={(emoji) => onReactMessage(msg.id, emoji)}
              onReply={() => {
                setEditingTarget(null);
                setReplyTarget(msg);
                textareaRef.current?.focus();
              }}
              onForward={() => onForwardMessage(msg)}
              onPin={() => onPinMessage(msg.id)}
              onEdit={() => {
                setReplyTarget(null);
                setEditingTarget(msg);
                setInputText(msg.text);
                window.setTimeout(() => textareaRef.current?.focus(), 0);
              }}
              onCopy={() => {
                const textToCopy = msg.text || getMessagePreview(msg);
                if (navigator.clipboard?.writeText) {
                  void navigator.clipboard.writeText(textToCopy);
                }
                onCopyToast('Copied to clipboard');
              }}
              onDelete={() => onDeleteMessage(msg.id)}
              onVotePoll={(optionId) => onVotePoll(msg.id, optionId)}
              onJumpToMessage={jumpToMessage}
              onOpenImage={onOpenLightbox}
            />
          ))
        )}

        {/* Typing Indicator Bar */}
        {isTyping && (
          <div className="flex items-center gap-2 pt-1" data-testid="typing-indicator">
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl rounded-bl-sm bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/70 shadow-sm">
              <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                {chat.name} is typing
              </span>
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 dark:bg-cyan-400 typing-dot-1" />
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 dark:bg-cyan-400 typing-dot-2" />
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 dark:bg-cyan-400 typing-dot-3" />
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Composer Footer */}
      {chat.kind === 'channel' ? (
        <footer className="px-4 py-3 bg-white/95 dark:bg-slate-900/95 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
              Broadcast Channel · Subscribed
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              Only channel administrators can publish posts
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleMute}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors shrink-0 ${
              chat.muted
                ? 'bg-gradient-to-r from-indigo-600 to-cyan-500 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {chat.muted ? (
              <>
                <Bell className="w-3.5 h-3.5" />
                <span>Unmute Channel</span>
              </>
            ) : (
              <>
                <BellOff className="w-3.5 h-3.5" />
                <span>Mute Channel</span>
              </>
            )}
          </button>
        </footer>
      ) : (
        <footer className="relative bg-white/95 dark:bg-slate-900/95 border-t border-slate-200 dark:border-slate-800 px-3 sm:px-4 py-2.5 shrink-0 z-20">
          {/* Slash Command Autocomplete (Bot Chat) */}
          {botSuggestions.length > 0 && (
            <div
              role="listbox"
              aria-label="Bot command suggestions"
              className="absolute bottom-full left-3 right-3 sm:left-4 sm:right-auto sm:w-80 mb-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl p-1.5 z-30"
            >
              <p className="px-2.5 py-1 text-[11px] font-semibold text-slate-400">
                Bot Commands
              </p>
              {botSuggestions.map((cmd) => (
                <button
                  key={cmd.command}
                  type="button"
                  onClick={() => {
                    onSendMessage({ kind: 'text', text: cmd.command });
                    setInputText('');
                  }}
                  className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-left hover:bg-indigo-500/10 transition-colors"
                >
                  <span className="font-mono-num text-xs font-semibold text-indigo-600 dark:text-cyan-400">
                    {cmd.command}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {cmd.description}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Emoji Picker Popover */}
          {emojiOpen && (
            <div
              role="dialog"
              aria-label="Emoji picker"
              className="absolute bottom-full left-3 mb-2 w-72 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl p-3 z-30 space-y-2.5"
            >
              {EMOJI_CATEGORIES.map((cat) => (
                <div key={cat.label}>
                  <p className="text-[11px] font-semibold text-slate-400 mb-1">
                    {cat.label}
                  </p>
                  <div className="grid grid-cols-5 gap-1">
                    {cat.emojis.map((em) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() => {
                          setInputText((prev) => prev + em);
                          textareaRef.current?.focus();
                        }}
                        className="h-9 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-lg flex items-center justify-center transition-transform hover:scale-110"
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Attachment Menu Popover */}
          {attachOpen && (
            <div
              role="menu"
              aria-label="Attachment options"
              className="absolute bottom-full left-12 mb-2 w-60 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl p-1.5 z-30 space-y-0.5"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => photoInputRef.current?.click()}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <ImageIcon className="w-4 h-4 text-cyan-500" />
                <span>Upload Photo</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onSendMessage({
                    kind: 'image',
                    imageUrl: chat.id === 'chat-maya' ? IMG_ALPINE : IMG_TOKYO,
                    imageCaption: 'Quick studio snapshot shared via ASChat',
                  });
                  setAttachOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <ImageIcon className="w-4 h-4 text-indigo-500" />
                <span>Send Sample Photo</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => docInputRef.current?.click()}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <FileText className="w-4 h-4 text-emerald-500" />
                <span>Attach Document</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setAttachOpen(false);
                  onOpenPollModal();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <BarChart2 className="w-4 h-4 text-amber-500" />
                <span>Create Poll</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onSendMessage({
                    kind: 'location',
                    title: 'ASChat Studio HQ',
                    address: '548 Market St, San Francisco, CA',
                    coords: '37.7897° N, 122.4014° W',
                  });
                  setAttachOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <MapPin className="w-4 h-4 text-rose-500" />
                <span>Share Location</span>
              </button>
            </div>
          )}

          {/* Hidden File Inputs */}
          <input
            ref={photoInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoFile}
            className="hidden"
          />
          <input
            ref={docInputRef}
            type="file"
            onChange={handleDocFile}
            className="hidden"
          />

          {/* Reply / Edit Banner */}
          {(replyTarget || editingTarget) && (
            <div className="mb-2 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/90 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-indigo-600 dark:text-cyan-400">
                  {editingTarget
                    ? 'Editing message'
                    : `Replying to ${replyTarget?.senderName}`}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 truncate">
                  {editingTarget
                    ? editingTarget.text
                    : getMessagePreview(replyTarget!)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setReplyTarget(null);
                  setEditingTarget(null);
                  if (editingTarget) setInputText('');
                }}
                aria-label="Cancel reply or edit"
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Live Voice Note Recorder OR Normal Composer */}
          {isRecordingVoice ? (
            <div className="flex items-center justify-between gap-3 py-1">
              <button
                type="button"
                onClick={() => {
                  setIsRecordingVoice(false);
                  setRecordSeconds(0);
                }}
                aria-label="Cancel voice recording"
                className="w-10 h-10 rounded-xl flex items-center justify-center text-rose-500 hover:bg-rose-500/10 shrink-0"
              >
                <Trash2 className="w-5 h-5" />
              </button>

              <div className="flex-1 flex items-center gap-3 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse shrink-0" />
                <span className="font-mono-num text-xs font-semibold text-slate-800 dark:text-slate-200 shrink-0">
                  {formatDuration(Math.floor(recordSeconds * 0.5))}
                </span>
                <div className="flex-1 flex items-center gap-1 h-6 overflow-hidden">
                  {recordBars.map((val, i) => (
                    <span
                      key={i}
                      style={{ height: `${Math.round(val * 100)}%` }}
                      className="flex-1 rounded-full bg-gradient-to-t from-indigo-500 to-cyan-400 transition-all duration-150"
                    />
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={sendVoiceNote}
                aria-label="Send voice note"
                className="w-10 h-10 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 text-white flex items-center justify-center shadow-sm hover:opacity-95 shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-end gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => {
                  setAttachOpen(false);
                  setEmojiOpen((o) => !o);
                }}
                aria-label="Toggle emoji picker"
                className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-indigo-500 dark:hover:text-cyan-400 shrink-0"
              >
                <Smile className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setEmojiOpen(false);
                  setAttachOpen((o) => !o);
                }}
                aria-label="Open attachments menu"
                className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-indigo-500 dark:hover:text-cyan-400 shrink-0"
              >
                <Paperclip className="w-5 h-5" />
              </button>

              <div className="flex-1 min-w-0 bg-slate-100 dark:bg-slate-800/90 rounded-2xl px-3.5 py-2 flex items-center">
                <textarea
                  ref={textareaRef}
                  rows={1}
                  value={inputText}
                  onChange={(e) => {
                    setInputText(e.target.value);
                    adjustTextareaHeight(e.target);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmitText();
                    }
                  }}
                  placeholder={
                    chat.kind === 'bot'
                      ? 'Type a message or / for commands...'
                      : 'Write a message...'
                  }
                  aria-label="Message input"
                  className="w-full bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 resize-none focus:outline-none max-h-[130px] leading-5"
                />
              </div>

              <button
                type="button"
                onClick={() => setIsRecordingVoice(true)}
                aria-label="Record voice note"
                title="Voice Note"
                className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-indigo-500 dark:hover:text-cyan-400 shrink-0"
              >
                <Mic className="w-5 h-5" />
              </button>

              {inputText.trim().length > 0 ? (
                <button
                  type="button"
                  onClick={handleSubmitText}
                  aria-label="Send message"
                  className="w-10 h-10 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 text-white flex items-center justify-center shadow-sm shadow-indigo-500/20 hover:opacity-95 transition-opacity shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onSendMessage({ kind: 'text', text: '👍' })}
                  aria-label="Send quick thumbs up"
                  title="Send 👍"
                  className="w-10 h-10 rounded-xl bg-gradient-to-r from-indigo-600/15 to-cyan-500/15 text-indigo-600 dark:text-cyan-400 hover:from-indigo-600/25 hover:to-cyan-500/25 flex items-center justify-center transition-colors shrink-0"
                >
                  <ThumbsUp className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </footer>
      )}
    </main>
  );
};
