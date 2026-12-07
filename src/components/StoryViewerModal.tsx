import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Send, X } from 'lucide-react';
import { StoryGroup } from '../types/chat';
import { formatChatListTime } from '../utils/chatLogic';
import { Avatar } from './Avatar';

interface StoryViewerModalProps {
  stories: StoryGroup[];
  initialStoryId: string;
  onClose: () => void;
  onMarkSeen: (storyId: string) => void;
  onReplyToStory: (story: StoryGroup, replyText: string) => void;
}

export const StoryViewerModal: React.FC<StoryViewerModalProps> = ({
  stories,
  initialStoryId,
  onClose,
  onMarkSeen,
  onReplyToStory,
}) => {
  const initialGroupIdx = Math.max(
    0,
    stories.findIndex((s) => s.id === initialStoryId)
  );
  const [groupIdx, setGroupIdx] = useState(initialGroupIdx);
  const [slideIdx, setSlideIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [replyText, setReplyText] = useState('');
  const [isPaused, setIsPaused] = useState(false);

  const currentGroup = stories[groupIdx];
  const currentSlide = currentGroup?.slides[slideIdx];

  useEffect(() => {
    if (currentGroup && !currentGroup.seen) {
      onMarkSeen(currentGroup.id);
    }
  }, [currentGroup?.id]);

  const goNext = () => {
    if (!currentGroup) {
      onClose();
      return;
    }
    if (slideIdx + 1 < currentGroup.slides.length) {
      setSlideIdx((i) => i + 1);
      setProgress(0);
    } else if (groupIdx + 1 < stories.length) {
      setGroupIdx((g) => g + 1);
      setSlideIdx(0);
      setProgress(0);
    } else {
      onClose();
    }
  };

  const goPrev = () => {
    if (slideIdx > 0) {
      setSlideIdx((i) => i - 1);
      setProgress(0);
    } else if (groupIdx > 0) {
      const prevGroup = stories[groupIdx - 1];
      setGroupIdx((g) => g - 1);
      setSlideIdx(Math.max(0, prevGroup.slides.length - 1));
      setProgress(0);
    } else {
      setProgress(0);
    }
  };

  useEffect(() => {
    if (isPaused || !currentSlide) return;
    const interval = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          goNext();
          return 0;
        }
        return prev + 2; // ~5s per slide
      });
    }, 100);
    return () => window.clearInterval(interval);
  }, [groupIdx, slideIdx, isPaused, currentSlide?.id]);

  if (!currentGroup || !currentSlide) return null;

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = replyText.trim();
    if (!trimmed) return;
    onReplyToStory(currentGroup, trimmed);
    setReplyText('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Story viewer for ${currentGroup.userName}`}
      className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-0 sm:p-4"
    >
      <div className="relative w-full h-full sm:max-w-[430px] sm:h-[760px] sm:max-h-[92vh] sm:rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 shadow-2xl flex flex-col">
        {/* Progress Bars */}
        <div className="absolute top-0 inset-x-0 z-20 p-3 pt-4 bg-gradient-to-b from-black/75 via-black/40 to-transparent space-y-3">
          <div className="flex items-center gap-1.5">
            {currentGroup.slides.map((slide, idx) => {
              const fillPct =
                idx < slideIdx ? 100 : idx === slideIdx ? progress : 0;
              return (
                <div
                  key={slide.id}
                  className="flex-1 h-1 rounded-full bg-white/25 overflow-hidden"
                >
                  <div
                    style={{ width: `${fillPct}%` }}
                    className="h-full bg-white transition-all duration-100"
                  />
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <Avatar
                src={currentGroup.avatarUrl}
                initials={currentGroup.avatarInitials}
                gradient={currentGroup.avatarGradient}
                alt={currentGroup.userName}
                size="sm"
              />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">
                  {currentGroup.userName}
                </p>
                <p className="font-mono-num text-[11px] text-white/75">
                  {formatChatListTime(currentSlide.timestamp)}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close story viewer"
              className="w-9 h-9 rounded-full bg-black/30 hover:bg-black/50 text-white flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Slide Content */}
        <div className="relative flex-1 flex items-center justify-center overflow-hidden">
          {currentSlide.imageUrl ? (
            <img
              src={currentSlide.imageUrl}
              alt={currentSlide.caption}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <div
              className={`w-full h-full bg-gradient-to-br ${
                currentSlide.gradientBg || 'from-indigo-600 to-cyan-500'
              } flex items-center justify-center p-8 text-center`}
            >
              <p className="font-display font-bold text-2xl text-white leading-snug">
                {currentSlide.caption}
              </p>
            </div>
          )}

          {/* Left / Right Tap Navigation Zones */}
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous story"
            className="absolute inset-y-16 left-0 w-1/3 z-10 flex items-center justify-start pl-2 opacity-0 hover:opacity-100 transition-opacity"
          >
            <span className="w-8 h-8 rounded-full bg-black/40 text-white flex items-center justify-center">
              <ChevronLeft className="w-5 h-5" />
            </span>
          </button>

          <button
            type="button"
            onClick={goNext}
            aria-label="Next story"
            className="absolute inset-y-16 right-0 w-1/3 z-10 flex items-center justify-end pr-2 opacity-0 hover:opacity-100 transition-opacity"
          >
            <span className="w-8 h-8 rounded-full bg-black/40 text-white flex items-center justify-center">
              <ChevronRight className="w-5 h-5" />
            </span>
          </button>
        </div>

        {/* Caption & Reply Input */}
        <div className="absolute bottom-0 inset-x-0 z-20 p-4 pt-10 bg-gradient-to-t from-black/85 via-black/55 to-transparent space-y-3">
          {currentSlide.imageUrl && currentSlide.caption && (
            <p className="text-sm text-white text-center font-medium leading-snug">
              {currentSlide.caption}
            </p>
          )}

          <form onSubmit={handleSendReply} className="flex items-center gap-2">
            <input
              type="text"
              value={replyText}
              onFocus={() => setIsPaused(true)}
              onBlur={() => setIsPaused(false)}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder={`Reply to ${currentGroup.userName.split(' ')[0]}'s story...`}
              aria-label="Reply to story"
              className="flex-1 h-11 px-4 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-sm text-white placeholder:text-white/70 focus:outline-none focus:border-cyan-400"
            />
            <button
              type="submit"
              aria-label="Send story reply"
              className="w-11 h-11 rounded-full bg-gradient-to-r from-indigo-600 to-cyan-500 text-white flex items-center justify-center shrink-0 hover:opacity-95"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
