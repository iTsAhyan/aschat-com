import React, { useEffect, useState } from 'react';
import {
  BarChart2,
  Check,
  CheckCheck,
  Copy,
  Edit3,
  Eye,
  FileText,
  Forward,
  MapPin,
  MoreHorizontal,
  Pause,
  Pin,
  Play,
  Reply,
  Trash2,
} from 'lucide-react';
import { BubbleTheme, ChatKind, ChatMessage } from '../types/chat';
import {
  BUBBLE_THEME_CLASSES,
  formatDuration,
  formatMessageTime,
  getPollMetrics,
} from '../utils/chatLogic';
import { Avatar } from './Avatar';

interface MessageBubbleProps {
  message: ChatMessage;
  chatKind: ChatKind;
  bubbleTheme: BubbleTheme;
  isOwn: boolean;
  isPinned: boolean;
  isHighlighted: boolean;
  isSearchMatch: boolean;
  searchQuery: string;
  isMenuOpen: boolean;
  onToggleMenu: () => void;
  onCloseMenu: () => void;
  onReact: (emoji: string) => void;
  onReply: () => void;
  onForward: () => void;
  onPin: () => void;
  onEdit: () => void;
  onCopy: () => void;
  onDelete: () => void;
  onVotePoll: (optionId: string) => void;
  onJumpToMessage: (messageId: string) => void;
  onOpenImage: (url: string, caption?: string) => void;
}

const QUICK_REACTIONS = ['👍', '❤️', '😂', '🔥', '😮'];

function highlightSearchText(text: string, query: string): React.ReactNode {
  const q = query.trim();
  if (!q) return text;
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
  return parts.map((part, idx) =>
    part.toLowerCase() === q.toLowerCase() ? (
      <mark
        key={idx}
        className="bg-amber-300/80 text-slate-950 rounded px-0.5"
      >
        {part}
      </mark>
    ) : (
      part
    )
  );
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  chatKind,
  bubbleTheme,
  isOwn,
  isPinned,
  isHighlighted,
  isSearchMatch,
  searchQuery,
  isMenuOpen,
  onToggleMenu,
  onCloseMenu,
  onReact,
  onReply,
  onForward,
  onPin,
  onEdit,
  onCopy,
  onDelete,
  onVotePoll,
  onJumpToMessage,
  onOpenImage,
}) => {
  const [isPlayingVoice, setIsPlayingVoice] = useState(false);
  const [voiceProgress, setVoiceProgress] = useState(0); // 0..1
  const [playbackSpeed, setPlaybackSpeed] = useState<1 | 1.5 | 2>(1);
  const [imgError, setImgError] = useState(false);

  const themeStyle = BUBBLE_THEME_CLASSES[bubbleTheme] || BUBBLE_THEME_CLASSES.default;

  useEffect(() => {
    if (!isPlayingVoice || !message.voice) return;
    const totalMs = Math.max(1000, message.voice.durationSec * 1000);
    const tickMs = 100;
    const step = (tickMs * playbackSpeed) / totalMs;
    const timer = window.setInterval(() => {
      setVoiceProgress((prev) => {
        if (prev + step >= 1) {
          setIsPlayingVoice(false);
          return 0;
        }
        return prev + step;
      });
    }, tickMs);
    return () => window.clearInterval(timer);
  }, [isPlayingVoice, playbackSpeed, message.voice]);

  const cycleSpeed = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPlaybackSpeed((prev) => (prev === 1 ? 1.5 : prev === 1.5 ? 2 : 1));
  };

  const reactionEntries = Object.entries(message.reactions ?? {}).filter(
    ([, users]) => users.length > 0
  );

  const pollMetrics = message.poll
    ? getPollMetrics(message.poll.options)
    : null;

  return (
    <div
      id={`msg-${message.id}`}
      data-testid="message-row"
      className={`group relative flex items-end gap-2.5 ${
        isOwn ? 'justify-end' : 'justify-start'
      }`}
    >
      {/* Incoming avatar for group chats */}
      {!isOwn && chatKind === 'group' && (
        <div className="mb-1 shrink-0">
          <Avatar
            src={message.senderAvatar}
            initials={message.senderName
              .split(' ')
              .map((n) => n[0])
              .join('')
              .slice(0, 2)
              .toUpperCase()}
            gradient="from-indigo-500 to-cyan-500"
            alt={message.senderName}
            size="xs"
          />
        </div>
      )}

      <div
        className={`relative max-w-[85%] sm:max-w-[72%] lg:max-w-[64%] flex flex-col ${
          isOwn ? 'items-end' : 'items-start'
        }`}
      >
        {/* Main Bubble */}
        <div
          onClick={onToggleMenu}
          className={`relative rounded-2xl px-3.5 py-2.5 cursor-pointer transition-all text-left select-text shadow-sm ${
            isOwn
              ? `${themeStyle.outgoing} rounded-br-sm`
              : 'bg-white dark:bg-slate-800/95 text-slate-900 dark:text-slate-100 border border-slate-200/80 dark:border-slate-700/70 rounded-bl-sm'
          } ${isHighlighted ? 'animate-flash-highlight ring-2 ring-cyan-400' : ''} ${
            isSearchMatch && !isHighlighted ? 'ring-2 ring-amber-400/70' : ''
          }`}
        >
          {/* Sender name in groups / channels */}
          {!isOwn && (chatKind === 'group' || chatKind === 'channel') && (
            <p className="text-[11px] font-semibold text-indigo-500 dark:text-cyan-400 mb-1">
              {message.senderName}
            </p>
          )}

          {/* Forwarded badge */}
          {message.forwardedFrom && (
            <div
              className={`flex items-center gap-1 text-[11px] italic mb-1 ${
                isOwn ? 'text-white/80' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Forward className="w-3 h-3" />
              <span>Forwarded from {message.forwardedFrom}</span>
            </div>
          )}

          {/* Quoted Reply Block */}
          {message.replyTo && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onJumpToMessage(message.replyTo!.messageId);
              }}
              className={`w-full text-left rounded-xl px-2.5 py-1.5 mb-2 transition-colors ${
                isOwn
                  ? 'bg-black/20 hover:bg-black/30 text-white'
                  : 'bg-slate-100 dark:bg-slate-900/80 hover:bg-slate-200/80 dark:hover:bg-slate-900 text-slate-800 dark:text-slate-200'
              }`}
            >
              <p
                className={`text-[11px] font-semibold truncate ${
                  isOwn ? 'text-cyan-200' : 'text-indigo-500 dark:text-cyan-400'
                }`}
              >
                {message.replyTo.senderName}
              </p>
              <p className="text-xs opacity-85 truncate">
                {message.replyTo.preview}
              </p>
            </button>
          )}

          {/* MESSAGE CONTENT BY KIND */}
          {message.kind === 'text' && (
            <p className="text-[14.5px] leading-relaxed whitespace-pre-wrap break-words">
              {highlightSearchText(message.text, searchQuery)}
            </p>
          )}

          {message.kind === 'image' && (
            <div className="space-y-2 max-w-[320px]">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (message.imageUrl) {
                    onOpenImage(message.imageUrl, message.imageCaption);
                  }
                }}
                aria-label="View full-size photo"
                className="block w-full overflow-hidden rounded-xl bg-slate-950/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                {message.imageUrl && !imgError ? (
                  <img
                    src={message.imageUrl}
                    alt={message.imageCaption || 'Shared image'}
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full max-h-[260px] object-cover rounded-xl hover:scale-[1.02] transition-transform duration-200"
                  />
                ) : (
                  <div className="w-[240px] h-[160px] flex items-center justify-center bg-gradient-to-br from-indigo-500/20 to-cyan-500/20 text-xs">
                    Image preview unavailable
                  </div>
                )}
              </button>
              {message.imageCaption && (
                <p className="text-[13.5px] leading-snug">
                  {highlightSearchText(message.imageCaption, searchQuery)}
                </p>
              )}
            </div>
          )}

          {message.kind === 'document' && message.document && (
            <div
              className={`flex items-center gap-3 rounded-xl p-2.5 ${
                isOwn
                  ? 'bg-black/20'
                  : 'bg-slate-100 dark:bg-slate-900/70'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  isOwn
                    ? 'bg-white/20 text-white'
                    : 'bg-indigo-500/15 text-indigo-600 dark:text-cyan-400'
                }`}
              >
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">
                  {highlightSearchText(message.document.fileName, searchQuery)}
                </p>
                <p
                  className={`text-xs font-mono-num ${
                    isOwn ? 'text-white/75' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {message.document.fileSize} · {message.document.fileType}
                </p>
              </div>
            </div>
          )}

          {message.kind === 'location' && message.location && (
            <div
              className={`rounded-xl overflow-hidden ${
                isOwn ? 'bg-black/20' : 'bg-slate-100 dark:bg-slate-900/70'
              }`}
            >
              <div className="h-24 w-full min-w-[230px] relative bg-gradient-to-br from-indigo-500/25 via-cyan-500/20 to-emerald-500/20 flex items-center justify-center">
                <div className="w-9 h-9 rounded-full bg-gradient-to-r from-indigo-600 to-cyan-500 text-white flex items-center justify-center shadow-md">
                  <MapPin className="w-4 h-4" />
                </div>
              </div>
              <div className="p-2.5">
                <p className="text-sm font-semibold">
                  {highlightSearchText(message.location.title, searchQuery)}
                </p>
                <p
                  className={`text-xs mt-0.5 ${
                    isOwn ? 'text-white/80' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {message.location.address}
                </p>
                <p
                  className={`text-[11px] font-mono-num mt-1 ${
                    isOwn ? 'text-white/65' : 'text-slate-400'
                  }`}
                >
                  {message.location.coords}
                </p>
              </div>
            </div>
          )}

          {message.kind === 'voice' && message.voice && (
            <div className="flex items-center gap-3 min-w-[220px] sm:min-w-[260px] py-0.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsPlayingVoice((p) => !p);
                }}
                aria-label={isPlayingVoice ? 'Pause voice note' : 'Play voice note'}
                className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-transform active:scale-95 ${
                  isOwn
                    ? 'bg-white text-indigo-600'
                    : 'bg-gradient-to-r from-indigo-600 to-cyan-500 text-white'
                }`}
              >
                {isPlayingVoice ? (
                  <Pause className="w-4 h-4 fill-current" />
                ) : (
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                )}
              </button>

              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-[3px] h-7">
                  {message.voice.waveform.map((amp, idx) => {
                    const barRatio = idx / message.voice!.waveform.length;
                    const isFilled = barRatio <= voiceProgress;
                    return (
                      <span
                        key={idx}
                        style={{ height: `${Math.round(amp * 100)}%` }}
                        className={`w-1 rounded-full transition-colors ${
                          isOwn
                            ? isFilled
                              ? 'bg-white'
                              : 'bg-white/40'
                            : isFilled
                              ? 'bg-indigo-500 dark:bg-cyan-400'
                              : 'bg-slate-300 dark:bg-slate-600'
                        }`}
                      />
                    );
                  })}
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono-num opacity-80">
                  <span>
                    {formatDuration(
                      isPlayingVoice
                        ? Math.round(voiceProgress * message.voice.durationSec)
                        : message.voice.durationSec
                    )}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={cycleSpeed}
                aria-label={`Playback speed ${playbackSpeed}x`}
                className={`px-2 py-1 rounded-lg text-[11px] font-mono-num font-semibold shrink-0 transition-colors ${
                  isOwn
                    ? 'bg-white/20 hover:bg-white/30 text-white'
                    : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200'
                }`}
              >
                {playbackSpeed}x
              </button>
            </div>
          )}

          {message.kind === 'poll' && message.poll && pollMetrics && (
            <div className="min-w-[240px] sm:min-w-[290px] space-y-2.5">
              <div className="flex items-start gap-2">
                <BarChart2 className="w-4 h-4 shrink-0 mt-0.5 opacity-80" />
                <div>
                  <p className="text-sm font-semibold leading-snug">
                    {highlightSearchText(message.poll.question, searchQuery)}
                  </p>
                  <p
                    className={`text-[11px] mt-0.5 ${
                      isOwn ? 'text-white/75' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {message.poll.allowMultiple ? 'Multiple choice' : 'Single choice'} ·{' '}
                    <span className="font-mono-num">{pollMetrics.totalVotes}</span>{' '}
                    {pollMetrics.totalVotes === 1 ? 'vote' : 'votes'}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                {message.poll.options.map((opt) => {
                  const pct = pollMetrics.percentages[opt.id] ?? 0;
                  const votedByMe = opt.voterIds.includes('me');
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onVotePoll(opt.id);
                      }}
                      className={`relative w-full overflow-hidden rounded-xl px-3 py-2 text-left transition-all border ${
                        isOwn
                          ? votedByMe
                            ? 'border-white bg-white/15'
                            : 'border-white/25 bg-black/15 hover:bg-black/25'
                          : votedByMe
                            ? 'border-indigo-500 dark:border-cyan-400 bg-indigo-500/10'
                            : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 hover:bg-slate-100 dark:hover:bg-slate-900'
                      }`}
                    >
                      <div
                        style={{ width: `${pct}%` }}
                        className={`absolute inset-y-0 left-0 transition-all duration-300 ${
                          isOwn
                            ? 'bg-white/20'
                            : 'bg-gradient-to-r from-indigo-500/20 to-cyan-500/20'
                        }`}
                      />
                      <div className="relative flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium flex items-center gap-1.5">
                          {votedByMe && <Check className="w-3.5 h-3.5 shrink-0" />}
                          {opt.text}
                        </span>
                        <span className="font-mono-num font-semibold shrink-0">
                          {pct}%
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Footer metadata: edited, views, pinned, timestamp, read receipt */}
          <div
            className={`flex items-center justify-end gap-1.5 mt-1 text-[10.5px] ${
              isOwn ? 'text-white/80' : 'text-slate-400 dark:text-slate-400'
            }`}
          >
            {isPinned && (
              <Pin
                aria-label="Pinned message"
                className="w-3 h-3 shrink-0 opacity-85"
              />
            )}
            {typeof message.views === 'number' && (
              <span className="inline-flex items-center gap-1 font-mono-num mr-1">
                <Eye className="w-3 h-3" />
                {message.views.toLocaleString()}
              </span>
            )}
            {message.edited && <span className="italic">edited</span>}
            <span className="font-mono-num">
              {formatMessageTime(message.timestamp)}
            </span>
            {isOwn &&
              (message.status === 'read' ? (
                <CheckCheck
                  aria-label="Read"
                  className="w-3.5 h-3.5 text-cyan-200 shrink-0"
                />
              ) : (
                <CheckCheck
                  aria-label="Delivered"
                  className="w-3.5 h-3.5 text-white/65 shrink-0"
                />
              ))}
          </div>
        </div>

        {/* Inline Reaction Pills */}
        {reactionEntries.length > 0 && (
          <div
            className={`flex flex-wrap items-center gap-1 mt-1 ${
              isOwn ? 'justify-end' : 'justify-start'
            }`}
          >
            {reactionEntries.map(([emoji, users]) => {
              const iReacted = users.includes('me');
              return (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => onReact(emoji)}
                  aria-label={`React with ${emoji} (${users.length})`}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs border transition-colors ${
                    iReacted
                      ? 'bg-indigo-500/20 border-indigo-400 text-indigo-600 dark:text-cyan-300'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  <span>{emoji}</span>
                  <span className="font-mono-num text-[11px] font-medium">
                    {users.length}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Message Context Menu Popover */}
        {isMenuOpen && (
          <div
            onClick={(e) => e.stopPropagation()}
            role="menu"
            aria-label="Message actions"
            className={`mt-1.5 z-30 w-56 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 shadow-xl p-1.5 ${
              isOwn ? 'self-end' : 'self-start'
            }`}
          >
            {/* Quick emoji reactions bar */}
            <div className="flex items-center justify-between px-1.5 py-1 mb-1 border-b border-slate-100 dark:border-slate-800">
              {QUICK_REACTIONS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => {
                    onReact(emoji);
                    onCloseMenu();
                  }}
                  aria-label={`React ${emoji}`}
                  className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-base transition-transform hover:scale-110"
                >
                  {emoji}
                </button>
              ))}
            </div>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onReply();
                onCloseMenu();
              }}
              className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Reply className="w-3.5 h-3.5" />
              <span>Reply</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onForward();
                onCloseMenu();
              }}
              className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Forward className="w-3.5 h-3.5" />
              <span>Forward</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onPin();
                onCloseMenu();
              }}
              className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Pin className="w-3.5 h-3.5" />
              <span>{isPinned ? 'Unpin Message' : 'Pin Message'}</span>
            </button>

            {isOwn && message.kind === 'text' && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onEdit();
                  onCloseMenu();
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Message</span>
              </button>
            )}

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onCopy();
                onCloseMenu();
              }}
              className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Text</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onDelete();
                onCloseMenu();
              }}
              className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          </div>
        )}
      </div>

      {/* Subtle quick menu trigger on hover */}
      <button
        type="button"
        onClick={onToggleMenu}
        aria-label="Open message menu"
        className={`opacity-0 group-hover:opacity-100 focus:opacity-100 w-7 h-7 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800/80 transition-opacity ${
          isOwn ? 'order-first' : 'order-last'
        }`}
      >
        <MoreHorizontal className="w-4 h-4" />
      </button>
    </div>
  );
};
