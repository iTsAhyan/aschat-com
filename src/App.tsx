import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ASChatState,
  BubbleTheme,
  CallLog,
  Chat,
  ChatFilter,
  ChatKind,
  ChatMessage,
  DisappearingTimer,
  NavTab,
  StoryGroup,
} from './types/chat';
import { createInitialDemoState } from './data/demoData';
import {
  clearStoredState,
  filterAndSortChats,
  generateBotReply,
  generateContextualAutoReply,
  getMessagePreview,
  getTotalUnreadCount,
  loadStateFromStorage,
  saveStateToStorage,
  toggleMessageReaction,
  togglePollVote,
} from './utils/chatLogic';
import { playSoundEffect } from './utils/sound';
import { NavigationRail } from './components/NavigationRail';
import { ChatSidebar } from './components/ChatSidebar';
import { ChatStage } from './components/ChatStage';
import { InfoDrawer } from './components/InfoDrawer';
import { StoryViewerModal } from './components/StoryViewerModal';
import { CallModal } from './components/CallModal';
import {
  AddStoryModal,
  ForwardModal,
  LightboxModal,
  NewChatModal,
  PollCreatorModal,
  SettingsModal,
} from './components/Modals';

export default function App() {
  const [state, setState] = useState<ASChatState>(() =>
    loadStateFromStorage(createInitialDemoState())
  );

  const [activeTab, setActiveTab] = useState<NavTab>('chats');
  const [filter, setFilter] = useState<ChatFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileView, setMobileView] = useState<'list' | 'chat'>('list');
  const [isInfoOpen, setIsInfoOpen] = useState(false);

  const [typingChatIds, setTypingChatIds] = useState<Record<string, boolean>>({});
  const replyTimeoutRef = useRef<Record<string, number>>({});

  // Modals State
  const [activeStoryId, setActiveStoryId] = useState<string | null>(null);
  const [addStoryOpen, setAddStoryOpen] = useState(false);
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [pollModalOpen, setPollModalOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [forwardTargetMsg, setForwardTargetMsg] = useState<ChatMessage | null>(null);
  const [lightboxData, setLightboxData] = useState<{
    url: string;
    caption?: string;
  } | null>(null);
  const [activeCall, setActiveCall] = useState<{
    chatId: string;
    type: 'voice' | 'video';
  } | null>(null);

  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((cur) => (cur === msg ? null : cur));
    }, 2400);
  };

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.settings.theme]);

  // Persist to localStorage
  useEffect(() => {
    saveStateToStorage(state);
  }, [state]);

  // Cleanup pending timeouts on unmount
  useEffect(() => {
    return () => {
      Object.values(replyTimeoutRef.current).forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const visibleChats = useMemo(
    () =>
      filterAndSortChats(state.chats, {
        archived: activeTab === 'archived',
        filter,
        searchQuery,
      }),
    [state.chats, activeTab, filter, searchQuery]
  );

  const activeChat = useMemo(
    () =>
      state.chats.find((c) => c.id === state.activeChatId) || state.chats[0],
    [state.chats, state.activeChatId]
  );

  const callChat = useMemo(
    () =>
      activeCall
        ? state.chats.find((c) => c.id === activeCall.chatId) || null
        : null,
    [state.chats, activeCall]
  );

  const totalUnread = useMemo(
    () => getTotalUnreadCount(state.chats),
    [state.chats]
  );

  const hasUnseenStories = useMemo(
    () => state.stories.some((s) => !s.seen),
    [state.stories]
  );

  const handleSelectChat = (chatId: string) => {
    setState((prev) => ({
      ...prev,
      activeChatId: chatId,
      chats: prev.chats.map((c) =>
        c.id === chatId ? { ...c, unreadCount: 0 } : c
      ),
    }));
    setMobileView('chat');
  };

  const handleToggleTheme = () => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  };

  const scheduleSimulatedReply = (chatSnapshot: Chat, sentText: string) => {
    if (chatSnapshot.kind === 'saved' || chatSnapshot.kind === 'channel') return;

    const chatId = chatSnapshot.id;
    if (replyTimeoutRef.current[chatId]) {
      window.clearTimeout(replyTimeoutRef.current[chatId]);
    }

    setTypingChatIds((prev) => ({ ...prev, [chatId]: true }));

    const delay = chatSnapshot.kind === 'bot' ? 650 : 1200;
    replyTimeoutRef.current[chatId] = window.setTimeout(() => {
      const replyContent =
        chatSnapshot.kind === 'bot'
          ? generateBotReply(sentText)
          : generateContextualAutoReply(chatSnapshot, sentText);

      const responderName =
        chatSnapshot.kind === 'group' && chatSnapshot.members?.length
          ? chatSnapshot.members.find((m) => m.id !== 'me')?.name || 'Maya Lin'
          : chatSnapshot.name;

      const responderAvatar =
        chatSnapshot.kind === 'group' && chatSnapshot.members?.length
          ? chatSnapshot.members.find((m) => m.id !== 'me')?.avatar
          : chatSnapshot.avatarUrl;

      const replyMsg: ChatMessage = {
        id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        chatId,
        senderId: chatSnapshot.kind === 'bot' ? 'bot' : 'peer',
        senderName: responderName,
        senderAvatar: responderAvatar,
        kind: 'text',
        text: replyContent,
        timestamp: Date.now(),
        status: 'read',
      };

      setTypingChatIds((prev) => ({ ...prev, [chatId]: false }));
      setState((prev) => {
        playSoundEffect('receive', prev.settings.soundEnabled);
        return {
          ...prev,
          chats: prev.chats.map((c) => {
            if (c.id !== chatId) return c;
            const isCurrentlyOpen = prev.activeChatId === chatId;
            return {
              ...c,
              unreadCount: isCurrentlyOpen ? 0 : c.unreadCount + 1,
              messages: [
                ...c.messages.map((m) =>
                  m.senderId === 'me' ? { ...m, status: 'read' as const } : m
                ),
                replyMsg,
              ],
            };
          }),
        };
      });
    }, delay);
  };

  const handleSendMessage = (
    payload:
      | { kind: 'text'; text: string; replyTo?: ChatMessage['replyTo'] }
      | { kind: 'image'; imageUrl: string; imageCaption?: string }
      | { kind: 'document'; fileName: string; fileSize: string; fileType: string }
      | { kind: 'location'; title: string; address: string; coords: string }
      | { kind: 'voice'; durationSec: number; waveform: number[] }
  ) => {
    if (!activeChat) return;

    const baseMsg: ChatMessage = {
      id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      chatId: activeChat.id,
      senderId: 'me',
      senderName: state.profile.name,
      senderAvatar: state.profile.avatarUrl,
      kind: payload.kind,
      text: payload.kind === 'text' ? payload.text : '',
      timestamp: Date.now(),
      status: 'delivered',
      ...(payload.kind === 'text' && payload.replyTo
        ? { replyTo: payload.replyTo }
        : {}),
      ...(payload.kind === 'image'
        ? { imageUrl: payload.imageUrl, imageCaption: payload.imageCaption }
        : {}),
      ...(payload.kind === 'document'
        ? {
            document: {
              fileName: payload.fileName,
              fileSize: payload.fileSize,
              fileType: payload.fileType,
            },
          }
        : {}),
      ...(payload.kind === 'location'
        ? {
            location: {
              title: payload.title,
              address: payload.address,
              coords: payload.coords,
            },
          }
        : {}),
      ...(payload.kind === 'voice'
        ? {
            voice: {
              durationSec: payload.durationSec,
              waveform: payload.waveform,
            },
          }
        : {}),
    };

    playSoundEffect('send', state.settings.soundEnabled);

    setState((prev) => ({
      ...prev,
      chats: prev.chats.map((c) =>
        c.id === activeChat.id
          ? { ...c, messages: [...c.messages, baseMsg], unreadCount: 0 }
          : c
      ),
    }));

    const summaryText =
      payload.kind === 'text' ? payload.text : getMessagePreview(baseMsg);
    scheduleSimulatedReply(activeChat, summaryText);
  };

  const handleCreatePoll = (
    question: string,
    options: string[],
    allowMultiple: boolean
  ) => {
    if (!activeChat) return;
    const pollMsg: ChatMessage = {
      id: `m-${Date.now()}-poll`,
      chatId: activeChat.id,
      senderId: 'me',
      senderName: state.profile.name,
      kind: 'poll',
      text: '',
      timestamp: Date.now(),
      status: 'delivered',
      poll: {
        question,
        allowMultiple,
        options: options.map((opt, idx) => ({
          id: `opt-${Date.now()}-${idx}`,
          text: opt,
          voterIds: [],
        })),
      },
    };
    playSoundEffect('send', state.settings.soundEnabled);
    setState((prev) => ({
      ...prev,
      chats: prev.chats.map((c) =>
        c.id === activeChat.id
          ? { ...c, messages: [...c.messages, pollMsg] }
          : c
      ),
    }));
    setPollModalOpen(false);
  };

  const handleEditMessage = (messageId: string, newText: string) => {
    if (!activeChat) return;
    setState((prev) => ({
      ...prev,
      chats: prev.chats.map((c) =>
        c.id === activeChat.id
          ? {
              ...c,
              messages: c.messages.map((m) =>
                m.id === messageId ? { ...m, text: newText, edited: true } : m
              ),
            }
          : c
      ),
    }));
  };

  const handleDeleteMessage = (messageId: string) => {
    if (!activeChat) return;
    setState((prev) => ({
      ...prev,
      chats: prev.chats.map((c) =>
        c.id === activeChat.id
          ? {
              ...c,
              pinnedMessageId:
                c.pinnedMessageId === messageId ? undefined : c.pinnedMessageId,
              messages: c.messages.filter((m) => m.id !== messageId),
            }
          : c
      ),
    }));
  };

  const handleReactMessage = (messageId: string, emoji: string) => {
    if (!activeChat) return;
    playSoundEffect('reaction', state.settings.soundEnabled);
    setState((prev) => ({
      ...prev,
      chats: prev.chats.map((c) =>
        c.id === activeChat.id
          ? {
              ...c,
              messages: c.messages.map((m) =>
                m.id === messageId
                  ? toggleMessageReaction(m, emoji, state.profile.id)
                  : m
              ),
            }
          : c
      ),
    }));
  };

  const handleVotePoll = (messageId: string, optionId: string) => {
    if (!activeChat) return;
    playSoundEffect('reaction', state.settings.soundEnabled);
    setState((prev) => ({
      ...prev,
      chats: prev.chats.map((c) =>
        c.id === activeChat.id
          ? {
              ...c,
              messages: c.messages.map((m) =>
                m.id === messageId
                  ? togglePollVote(m, optionId, state.profile.id)
                  : m
              ),
            }
          : c
      ),
    }));
  };

  const handlePinMessage = (messageId: string) => {
    if (!activeChat) return;
    setState((prev) => ({
      ...prev,
      chats: prev.chats.map((c) =>
        c.id === activeChat.id
          ? {
              ...c,
              pinnedMessageId:
                c.pinnedMessageId === messageId ? undefined : messageId,
            }
          : c
      ),
    }));
  };

  const handleForwardToChat = (targetChatId: string) => {
    if (!forwardTargetMsg) return;
    const forwarded: ChatMessage = {
      ...forwardTargetMsg,
      id: `m-${Date.now()}-fwd`,
      chatId: targetChatId,
      senderId: 'me',
      senderName: state.profile.name,
      timestamp: Date.now(),
      status: 'delivered',
      forwardedFrom: forwardTargetMsg.senderName,
      reactions: undefined,
    };

    playSoundEffect('send', state.settings.soundEnabled);
    setState((prev) => ({
      ...prev,
      activeChatId: targetChatId,
      chats: prev.chats.map((c) =>
        c.id === targetChatId
          ? { ...c, messages: [...c.messages, forwarded], unreadCount: 0 }
          : c
      ),
    }));
    setForwardTargetMsg(null);
    setMobileView('chat');
    showToast('Message forwarded');
  };

  const handleCreateNewChat = (payload: {
    kind: Extract<ChatKind, 'direct' | 'group' | 'channel'>;
    name: string;
    username: string;
    bio: string;
  }) => {
    const initials = payload.name
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    const newChat: Chat = {
      id: `chat-${Date.now()}`,
      kind: payload.kind,
      name: payload.name,
      username: payload.username,
      bio: payload.bio,
      avatarInitials: initials || 'AS',
      avatarGradient:
        payload.kind === 'channel'
          ? 'from-indigo-600 to-cyan-500'
          : payload.kind === 'group'
            ? 'from-violet-600 to-cyan-500'
            : 'from-sky-500 to-indigo-600',
      online: payload.kind === 'direct',
      e2eEncrypted: payload.kind === 'direct',
      verified: payload.kind === 'channel',
      memberCount: payload.kind === 'group' ? 4 : undefined,
      subscriberCount: payload.kind === 'channel' ? 1 : undefined,
      members:
        payload.kind === 'group'
          ? [
              {
                id: 'me',
                name: state.profile.name,
                username: state.profile.username,
                role: 'Admin',
                avatar: state.profile.avatarUrl,
                online: true,
              },
            ]
          : undefined,
      pinned: false,
      muted: false,
      archived: false,
      unreadCount: 0,
      bubbleTheme: 'default',
      disappearingTimer: 'off',
      messages: [
        {
          id: `m-${Date.now()}-init`,
          chatId: '',
          senderId: payload.kind === 'channel' ? 'channel' : 'system',
          senderName: payload.name,
          kind: 'text',
          text:
            payload.kind === 'channel'
              ? `Welcome to ${payload.name}. Updates posted here reach all subscribers.`
              : `Conversation with ${payload.name} created.`,
          timestamp: Date.now(),
          status: 'read',
          ...(payload.kind === 'channel' ? { views: 1 } : {}),
        },
      ],
    };
    newChat.messages[0].chatId = newChat.id;

    setState((prev) => ({
      ...prev,
      chats: [newChat, ...prev.chats],
      activeChatId: newChat.id,
    }));
    setActiveTab('chats');
    setFilter('all');
    setNewChatOpen(false);
    setMobileView('chat');
  };

  const handlePublishStory = (caption: string, gradientBg: string) => {
    const slide = {
      id: `slide-${Date.now()}`,
      gradientBg,
      caption,
      timestamp: Date.now(),
    };
    const initials = state.profile.name
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    setState((prev) => {
      const existing = prev.stories.find((s) => s.userId === 'me');
      if (existing) {
        return {
          ...prev,
          stories: prev.stories.map((s) =>
            s.userId === 'me'
              ? { ...s, seen: false, slides: [...s.slides, slide] }
              : s
          ),
        };
      }
      const myStory: StoryGroup = {
        id: 'story-me',
        userId: 'me',
        chatId: 'chat-saved',
        userName: state.profile.name,
        username: state.profile.username,
        avatarUrl: state.profile.avatarUrl,
        avatarInitials: initials || 'AS',
        avatarGradient: 'from-indigo-600 to-cyan-500',
        online: true,
        seen: false,
        slides: [slide],
      };
      return {
        ...prev,
        stories: [myStory, ...prev.stories],
      };
    });
    setAddStoryOpen(false);
    showToast('Story published');
  };

  const handleReplyToStory = (story: StoryGroup, replyText: string) => {
    const targetChatId =
      story.chatId ||
      state.chats.find((c) => c.name === story.userName)?.id ||
      state.activeChatId;

    const msg: ChatMessage = {
      id: `m-${Date.now()}-story-reply`,
      chatId: targetChatId,
      senderId: 'me',
      senderName: state.profile.name,
      kind: 'text',
      text: `Replied to story: "${replyText}"`,
      timestamp: Date.now(),
      status: 'delivered',
    };

    playSoundEffect('send', state.settings.soundEnabled);
    setState((prev) => ({
      ...prev,
      activeChatId: targetChatId,
      chats: prev.chats.map((c) =>
        c.id === targetChatId
          ? { ...c, messages: [...c.messages, msg], unreadCount: 0 }
          : c
      ),
    }));
    setActiveTab('chats');
    setMobileView('chat');
    showToast(`Reply sent to ${story.userName}`);
  };

  const handleEndCall = (durationSec: number) => {
    if (!activeCall || !callChat) {
      setActiveCall(null);
      return;
    }

    const newLog: CallLog = {
      id: `call-${Date.now()}`,
      chatId: callChat.id,
      contactName: callChat.name,
      avatarUrl: callChat.avatarUrl,
      avatarInitials: callChat.avatarInitials,
      avatarGradient: callChat.avatarGradient,
      type: activeCall.type,
      direction: durationSec > 0 ? 'outgoing' : 'missed',
      timestamp: Date.now(),
      durationSec,
    };

    setState((prev) => ({
      ...prev,
      calls: [newLog, ...prev.calls],
    }));
    setActiveCall(null);
    showToast('Call logged to Calls history');
  };

  const updateChatById = (chatId: string, updater: (c: Chat) => Chat) => {
    setState((prev) => ({
      ...prev,
      chats: prev.chats.map((c) => (c.id === chatId ? updater(c) : c)),
    }));
  };

  return (
    <div className="h-dvh w-screen overflow-hidden flex flex-col md:flex-row bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Left Navigation Rail (Desktop) & Bottom Bar (Mobile) */}
      <NavigationRail
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setMobileView('list');
        }}
        totalUnread={totalUnread}
        hasUnseenStories={hasUnseenStories}
        theme={state.settings.theme}
        onToggleTheme={handleToggleTheme}
        onOpenSettings={() => setSettingsOpen(true)}
        profile={state.profile}
        mobileHidden={mobileView === 'chat'}
      />

      {/* Left Sidebar (hidden on mobile when viewing chat stage) */}
      <div
        className={`${
          mobileView === 'chat' ? 'hidden md:flex' : 'flex'
        } h-full w-full md:w-auto shrink-0`}
      >
        <ChatSidebar
          activeTab={activeTab}
          chats={visibleChats}
          activeChatId={activeChat?.id || ''}
          onSelectChat={handleSelectChat}
          filter={filter}
          onChangeFilter={setFilter}
          searchQuery={searchQuery}
          onChangeSearch={setSearchQuery}
          stories={state.stories}
          onOpenStory={(storyId) => setActiveStoryId(storyId)}
          onOpenAddStory={() => setAddStoryOpen(true)}
          onOpenNewChat={() => setNewChatOpen(true)}
          calls={state.calls}
          onStartCall={(chatId, type) => {
            playSoundEffect('call', state.settings.soundEnabled);
            setActiveCall({ chatId, type });
          }}
          onToggleArchiveChat={(chatId) =>
            updateChatById(chatId, (c) => ({ ...c, archived: !c.archived }))
          }
          theme={state.settings.theme}
          onToggleTheme={handleToggleTheme}
          onOpenSettings={() => setSettingsOpen(true)}
          profile={state.profile}
        />
      </div>

      {/* Main Chat Stage */}
      {activeChat && (
        <div
          className={`${
            mobileView === 'list' ? 'hidden md:flex' : 'flex'
          } flex-1 min-w-0 h-full`}
        >
          <ChatStage
            chat={activeChat}
            theme={state.settings.theme}
            wallpaper={state.settings.wallpaper}
            isTyping={Boolean(typingChatIds[activeChat.id])}
            onBackMobile={() => setMobileView('list')}
            onToggleInfoDrawer={() => setIsInfoOpen((o) => !o)}
            isInfoOpen={isInfoOpen}
            onStartCall={(type) => {
              playSoundEffect('call', state.settings.soundEnabled);
              setActiveCall({ chatId: activeChat.id, type });
            }}
            onToggleMute={() =>
              updateChatById(activeChat.id, (c) => ({ ...c, muted: !c.muted }))
            }
            onSendMessage={handleSendMessage}
            onEditMessage={handleEditMessage}
            onDeleteMessage={handleDeleteMessage}
            onReactMessage={handleReactMessage}
            onPinMessage={handlePinMessage}
            onUnpinMessage={() =>
              updateChatById(activeChat.id, (c) => ({
                ...c,
                pinnedMessageId: undefined,
              }))
            }
            onForwardMessage={(msg) => setForwardTargetMsg(msg)}
            onVotePoll={handleVotePoll}
            onOpenPollModal={() => setPollModalOpen(true)}
            onOpenLightbox={(url, caption) => setLightboxData({ url, caption })}
            onCopyToast={showToast}
          />
        </div>
      )}

      {/* Right Info & Theme Drawer */}
      {isInfoOpen && activeChat && (
        <InfoDrawer
          chat={activeChat}
          onClose={() => setIsInfoOpen(false)}
          onChangeBubbleTheme={(bubbleTheme: BubbleTheme) =>
            updateChatById(activeChat.id, (c) => ({ ...c, bubbleTheme }))
          }
          onToggleMute={() =>
            updateChatById(activeChat.id, (c) => ({ ...c, muted: !c.muted }))
          }
          onChangeDisappearingTimer={(disappearingTimer: DisappearingTimer) =>
            updateChatById(activeChat.id, (c) => ({ ...c, disappearingTimer }))
          }
          onToggleArchive={() => {
            updateChatById(activeChat.id, (c) => ({ ...c, archived: !c.archived }));
            setIsInfoOpen(false);
          }}
          onTogglePinChat={() =>
            updateChatById(activeChat.id, (c) => ({ ...c, pinned: !c.pinned }))
          }
          onClearHistory={() => {
            updateChatById(activeChat.id, (c) => ({
              ...c,
              messages: [],
              pinnedMessageId: undefined,
            }));
            showToast('Chat history cleared');
          }}
          onOpenLightbox={(url, caption) => setLightboxData({ url, caption })}
        />
      )}

      {/* Story Viewer Modal */}
      {activeStoryId && (
        <StoryViewerModal
          stories={state.stories}
          initialStoryId={activeStoryId}
          onClose={() => setActiveStoryId(null)}
          onMarkSeen={(storyId) =>
            setState((prev) => ({
              ...prev,
              stories: prev.stories.map((s) =>
                s.id === storyId ? { ...s, seen: true } : s
              ),
            }))
          }
          onReplyToStory={handleReplyToStory}
        />
      )}

      {/* Voice / Video Call Modal */}
      {activeCall && callChat && (
        <CallModal
          chat={callChat}
          callType={activeCall.type}
          onEndCall={handleEndCall}
        />
      )}

      {/* Image Lightbox */}
      {lightboxData && (
        <LightboxModal
          imageUrl={lightboxData.url}
          caption={lightboxData.caption}
          onClose={() => setLightboxData(null)}
        />
      )}

      {/* Forward Message Modal */}
      {forwardTargetMsg && (
        <ForwardModal
          message={forwardTargetMsg}
          chats={state.chats}
          onForward={handleForwardToChat}
          onClose={() => setForwardTargetMsg(null)}
        />
      )}

      {/* New Chat / Group / Channel Modal */}
      {newChatOpen && (
        <NewChatModal
          onCreate={handleCreateNewChat}
          onClose={() => setNewChatOpen(false)}
        />
      )}

      {/* Poll Creator Modal */}
      {pollModalOpen && (
        <PollCreatorModal
          onCreatePoll={handleCreatePoll}
          onClose={() => setPollModalOpen(false)}
        />
      )}

      {/* Add Story Modal */}
      {addStoryOpen && (
        <AddStoryModal
          onPublish={handlePublishStory}
          onClose={() => setAddStoryOpen(false)}
        />
      )}

      {/* Profile & Settings Modal */}
      {settingsOpen && (
        <SettingsModal
          profile={state.profile}
          settings={state.settings}
          onUpdateProfile={(profile) =>
            setState((prev) => ({ ...prev, profile }))
          }
          onUpdateSettings={(settings) =>
            setState((prev) => ({ ...prev, settings }))
          }
          onResetDemoData={() => {
            clearStoredState();
            const fresh = createInitialDemoState();
            setState(fresh);
            setActiveTab('chats');
            setFilter('all');
            setSearchQuery('');
            showToast('Demo data restored');
          }}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {/* Subtle Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold shadow-lg pointer-events-none"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
