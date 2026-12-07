import React, { useState } from 'react';
import {
  Check,
  Forward,
  Megaphone,
  MessageSquarePlus,
  Plus,
  RotateCcw,
  Trash2,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  AppSettings,
  Chat,
  ChatKind,
  ChatMessage,
  UserProfile,
  WallpaperStyle,
} from '../types/chat';
import { getMessagePreview } from '../utils/chatLogic';
import { Avatar } from './Avatar';

/* 1. IMAGE LIGHTBOX MODAL */
export const LightboxModal: React.FC<{
  imageUrl: string;
  caption?: string;
  onClose: () => void;
}> = ({ imageUrl, caption, onClose }) => (
  <div
    role="dialog"
    aria-modal="true"
    aria-label="Image Lightbox"
    onClick={onClose}
    className="fixed inset-0 z-50 bg-slate-950/92 backdrop-blur-md flex flex-col items-center justify-center p-4"
  >
    <button
      type="button"
      onClick={onClose}
      aria-label="Close image preview"
      className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
    >
      <X className="w-5 h-5" />
    </button>
    <div
      onClick={(e) => e.stopPropagation()}
      className="max-w-4xl max-h-[85vh] flex flex-col items-center gap-3"
    >
      <img
        src={imageUrl}
        alt={caption || 'Full size preview'}
        referrerPolicy="no-referrer"
        className="max-h-[75vh] w-auto rounded-2xl shadow-2xl object-contain"
      />
      {caption && (
        <p className="text-sm text-slate-200 text-center max-w-xl">{caption}</p>
      )}
    </div>
  </div>
);

/* 2. FORWARD MESSAGE MODAL */
export const ForwardModal: React.FC<{
  message: ChatMessage;
  chats: Chat[];
  onForward: (targetChatId: string) => void;
  onClose: () => void;
}> = ({ message, chats, onForward, onClose }) => (
  <div
    role="dialog"
    aria-modal="true"
    aria-label="Forward Message"
    className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
  >
    <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Forward className="w-4 h-4 text-indigo-500 dark:text-cyan-400" />
          <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100">
            Forward Message
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close forward modal"
          className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="px-5 py-3 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
          {getMessagePreview(message)}
        </p>
      </div>

      <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60">
        {chats
          .filter((c) => c.kind !== 'channel')
          .map((chat) => (
            <button
              key={chat.id}
              type="button"
              onClick={() => onForward(chat.id)}
              className="w-full flex items-center gap-3 px-5 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-left transition-colors"
            >
              <Avatar
                src={chat.avatarUrl}
                initials={chat.avatarInitials}
                gradient={chat.avatarGradient}
                alt={chat.name}
                size="sm"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {chat.name}
                </p>
                <p className="text-xs text-slate-400 truncate">{chat.username}</p>
              </div>
              <span className="text-xs font-medium text-indigo-500 dark:text-cyan-400">
                Send
              </span>
            </button>
          ))}
      </div>
    </div>
  </div>
);

/* 3. NEW CONVERSATION MODAL */
export const NewChatModal: React.FC<{
  onCreate: (payload: {
    kind: Extract<ChatKind, 'direct' | 'group' | 'channel'>;
    name: string;
    username: string;
    bio: string;
  }) => void;
  onClose: () => void;
}> = ({ onCreate, onClose }) => {
  const [kind, setKind] = useState<'direct' | 'group' | 'channel'>('direct');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a name.');
      return;
    }
    const normalizedHandle = username.trim()
      ? username.trim().startsWith('@')
        ? username.trim()
        : `@${username.trim()}`
      : `@${name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_')}`;

    onCreate({
      kind,
      name: name.trim(),
      username: normalizedHandle,
      bio:
        bio.trim() ||
        (kind === 'channel'
          ? 'Broadcast updates and announcements.'
          : kind === 'group'
            ? 'New group conversation on ASChat.'
            : 'End-to-end encrypted direct conversation.'),
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="New Conversation"
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h3 className="font-display font-semibold text-base text-slate-900 dark:text-slate-100">
            New Conversation
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close new conversation modal"
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'direct', label: 'Direct', icon: <MessageSquarePlus className="w-4 h-4" /> },
                { id: 'group', label: 'Group', icon: <Users className="w-4 h-4" /> },
                { id: 'channel', label: 'Channel', icon: <Megaphone className="w-4 h-4" /> },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setKind(opt.id)}
                className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold border transition-colors ${
                  kind === opt.id
                    ? 'bg-gradient-to-r from-indigo-600 to-cyan-500 text-white border-transparent'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {opt.icon}
                <span>{opt.label}</span>
              </button>
            ))}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              {kind === 'direct' ? 'Contact Name' : kind === 'group' ? 'Group Name' : 'Channel Name'}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              placeholder={
                kind === 'direct'
                  ? 'e.g. Jordan Rivera'
                  : kind === 'group'
                    ? 'e.g. Product Launch Crew'
                    : 'e.g. Engineering Digest'
              }
              className="w-full h-10 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              @username (optional)
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="@handle"
              className="w-full h-10 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Bio / Description
            </label>
            <input
              type="text"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Short description..."
              className="w-full h-10 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-400"
            />
          </div>

          {error && <p className="text-xs text-rose-500 font-medium">{error}</p>}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-indigo-600 to-cyan-500 text-white hover:opacity-95"
            >
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* 4. POLL CREATOR MODAL */
export const PollCreatorModal: React.FC<{
  onCreatePoll: (question: string, options: string[], allowMultiple: boolean) => void;
  onClose: () => void;
}> = ({ onCreatePoll, onClose }) => {
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [allowMultiple, setAllowMultiple] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanOpts = options.map((o) => o.trim()).filter(Boolean);
    if (!question.trim() || cleanOpts.length < 2) {
      setError('Enter a question and at least two options.');
      return;
    }
    onCreatePoll(question.trim(), cleanOpts, allowMultiple);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Create Poll"
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h3 className="font-display font-semibold text-base text-slate-900 dark:text-slate-100">
            Create Poll
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close poll creator"
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Question
            </label>
            <input
              type="text"
              value={question}
              onChange={(e) => {
                setQuestion(e.target.value);
                setError('');
              }}
              placeholder="Ask a question..."
              className="w-full h-10 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-400"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Options
            </label>
            {options.map((opt, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={opt}
                  onChange={(e) => {
                    const next = [...options];
                    next[idx] = e.target.value;
                    setOptions(next);
                    setError('');
                  }}
                  placeholder={`Option ${idx + 1}`}
                  className="flex-1 h-10 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                />
                {options.length > 2 && (
                  <button
                    type="button"
                    onClick={() => setOptions(options.filter((_, i) => i !== idx))}
                    aria-label={`Remove option ${idx + 1}`}
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}

            {options.length < 5 && (
              <button
                type="button"
                onClick={() => setOptions([...options, ''])}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-500 dark:text-cyan-400 hover:underline pt-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Option</span>
              </button>
            )}
          </div>

          <label className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 cursor-pointer">
            <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
              Allow multiple answers
            </span>
            <input
              type="checkbox"
              checked={allowMultiple}
              onChange={(e) => setAllowMultiple(e.target.checked)}
              className="accent-indigo-600 w-4 h-4"
            />
          </label>

          {error && <p className="text-xs text-rose-500 font-medium">{error}</p>}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-indigo-600 to-cyan-500 text-white hover:opacity-95"
            >
              Send Poll
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* 5. ADD STORY MODAL */
const STORY_GRADIENTS = [
  'from-indigo-600 via-violet-600 to-cyan-500',
  'from-rose-500 via-fuchsia-600 to-indigo-600',
  'from-emerald-500 via-teal-500 to-cyan-600',
  'from-amber-500 via-orange-500 to-rose-500',
];

export const AddStoryModal: React.FC<{
  onPublish: (caption: string, gradientBg: string) => void;
  onClose: () => void;
}> = ({ onPublish, onClose }) => {
  const [caption, setCaption] = useState('');
  const [gradientBg, setGradientBg] = useState(STORY_GRADIENTS[0]);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!caption.trim()) {
      setError('Write a caption for your story.');
      return;
    }
    onPublish(caption.trim(), gradientBg);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Add Story"
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h3 className="font-display font-semibold text-base text-slate-900 dark:text-slate-100">
            Create Story
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close add story modal"
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div
            className={`h-44 rounded-2xl bg-gradient-to-br ${gradientBg} p-5 flex items-center justify-center text-center`}
          >
            <p className="font-display font-bold text-lg text-white leading-snug">
              {caption.trim() || 'Your story preview appears here...'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {STORY_GRADIENTS.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGradientBg(g)}
                aria-label="Choose story background"
                className={`flex-1 h-8 rounded-xl bg-gradient-to-r ${g} flex items-center justify-center text-white ${
                  gradientBg === g ? 'ring-2 ring-cyan-400 ring-offset-2 dark:ring-offset-slate-900' : ''
                }`}
              >
                {gradientBg === g && <Check className="w-4 h-4" />}
              </button>
            ))}
          </div>

          <textarea
            rows={2}
            value={caption}
            onChange={(e) => {
              setCaption(e.target.value);
              setError('');
            }}
            placeholder="Share a quick update..."
            className="w-full p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-400 resize-none"
          />

          {error && <p className="text-xs text-rose-500 font-medium">{error}</p>}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-indigo-600 to-cyan-500 text-white hover:opacity-95"
            >
              Publish Story
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* 6. PROFILE & SETTINGS MODAL */
export const SettingsModal: React.FC<{
  profile: UserProfile;
  settings: AppSettings;
  onUpdateProfile: (next: UserProfile) => void;
  onUpdateSettings: (next: AppSettings) => void;
  onResetDemoData: () => void;
  onClose: () => void;
}> = ({
  profile,
  settings,
  onUpdateProfile,
  onUpdateSettings,
  onResetDemoData,
  onClose,
}) => {
  const [name, setName] = useState(profile.name);
  const [bio, setBio] = useState(profile.bio);
  const [confirmReset, setConfirmReset] = useState(false);

  const initials = name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...profile,
      name: name.trim() || profile.name,
      bio: bio.trim(),
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Profile and Settings"
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
          <h3 className="font-display font-semibold text-base text-slate-900 dark:text-slate-100">
            Profile & Settings
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings modal"
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-5 space-y-5 overflow-y-auto">
          {/* User Profile Edit */}
          <div className="flex items-center gap-4">
            <Avatar
              src={profile.avatarUrl}
              initials={initials || 'AS'}
              gradient="from-indigo-600 to-cyan-500"
              alt={name}
              size="lg"
              online={true}
            />
            <div className="flex-1 min-w-0">
              <p className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100 truncate">
                {name || profile.name}
              </p>
              <p className="font-mono-num text-xs text-slate-500 dark:text-slate-400">
                {profile.username}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Display Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-400"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Bio
              </label>
              <input
                type="text"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-400"
              />
            </div>
          </div>

          {/* Appearance Theme */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Appearance & Wallpaper
            </p>

            <div className="grid grid-cols-2 gap-2">
              {(['dark', 'light'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => onUpdateSettings({ ...settings, theme: t })}
                  className={`py-2 rounded-xl text-xs font-semibold capitalize border transition-colors ${
                    settings.theme === t
                      ? 'bg-gradient-to-r from-indigo-600 to-cyan-500 text-white border-transparent'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {t} Mode
                </button>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'doodle', label: 'Doodle SVG' },
                  { id: 'gradient', label: 'Soft Gradient' },
                  { id: 'solid', label: 'Solid Matte' },
                ] as { id: WallpaperStyle; label: string }[]
              ).map((wp) => (
                <button
                  key={wp.id}
                  type="button"
                  onClick={() => onUpdateSettings({ ...settings, wallpaper: wp.id })}
                  className={`py-2 px-2 rounded-xl text-xs font-medium border transition-colors ${
                    settings.wallpaper === wp.id
                      ? 'border-indigo-500 dark:border-cyan-400 bg-indigo-500/10 text-indigo-600 dark:text-cyan-300'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {wp.label}
                </button>
              ))}
            </div>

            {/* Sound Effects Toggle */}
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({
                  ...settings,
                  soundEnabled: !settings.soundEnabled,
                })
              }
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70"
            >
              <span className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200">
                {settings.soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-cyan-500" />
                ) : (
                  <VolumeX className="w-4 h-4 text-slate-400" />
                )}
                <span>Sound Effects (Web Audio)</span>
              </span>
              <span
                className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center ${
                  settings.soundEnabled
                    ? 'bg-indigo-600 justify-end'
                    : 'bg-slate-300 dark:bg-slate-700 justify-start'
                }`}
              >
                <span className="w-4 h-4 rounded-full bg-white shadow-xs" />
              </span>
            </button>
          </div>

          {/* Reset Demo Data */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-500 hover:underline"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Demo Data</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetDemoData();
                    setConfirmReset(false);
                    onClose();
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 text-white"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2.5 py-1.5 rounded-lg text-xs text-slate-500"
                >
                  Cancel
                </button>
              </div>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-indigo-600 to-cyan-500 text-white hover:opacity-95"
              >
                Save Changes
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
