import React from 'react';
import {
  Archive,
  CircleDot,
  MessageSquare,
  Moon,
  Phone,
  Settings,
  Sun,
} from 'lucide-react';
import { NavTab, UserProfile } from '../types/chat';
import { Avatar } from './Avatar';

interface NavigationRailProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  totalUnread: number;
  hasUnseenStories: boolean;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onOpenSettings: () => void;
  profile: UserProfile;
  mobileHidden?: boolean;
}

export const NavigationRail: React.FC<NavigationRailProps> = ({
  activeTab,
  onSelectTab,
  totalUnread,
  hasUnseenStories,
  theme,
  onToggleTheme,
  onOpenSettings,
  profile,
  mobileHidden = false,
}) => {
  const navItems: {
    id: NavTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
    dot?: boolean;
  }[] = [
    {
      id: 'chats',
      label: 'Chats',
      icon: <MessageSquare className="w-5 h-5" />,
      badge: totalUnread,
    },
    {
      id: 'stories',
      label: 'Stories',
      icon: <CircleDot className="w-5 h-5" />,
      dot: hasUnseenStories,
    },
    {
      id: 'calls',
      label: 'Calls',
      icon: <Phone className="w-5 h-5" />,
    },
    {
      id: 'archived',
      label: 'Archived',
      icon: <Archive className="w-5 h-5" />,
    },
  ];

  const initials = profile.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      {/* Desktop Left Navigation Rail */}
      <nav
        aria-label="Primary Navigation"
        className="hidden md:flex flex-col items-center justify-between w-[72px] shrink-0 py-4 bg-slate-100/90 dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800/80 z-20"
      >
        <div className="flex flex-col items-center gap-6 w-full">
          {/* Top AS Gradient Logo Mark */}
          <button
            type="button"
            onClick={() => onSelectTab('chats')}
            aria-label="ASChat Home"
            className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-600 to-cyan-500 flex items-center justify-center text-white font-display font-extrabold text-base tracking-tight shadow-md shadow-indigo-500/20 hover:opacity-95 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            AS
          </button>

          {/* Navigation Tabs */}
          <div className="flex flex-col items-center gap-2 w-full px-2">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-label={item.label}
                  aria-current={isActive ? 'page' : undefined}
                  title={item.label}
                  className={`relative w-12 h-12 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                    isActive
                      ? 'bg-gradient-to-br from-indigo-600/15 to-cyan-500/15 text-indigo-600 dark:text-cyan-400 font-semibold'
                      : 'text-slate-500 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {isActive && (
                    <span className="absolute left-0 top-2.5 bottom-2.5 w-1 rounded-r-full bg-gradient-to-b from-indigo-500 to-cyan-400" />
                  )}
                  {item.icon}
                  <span className="text-[10px] leading-none tracking-tight">
                    {item.label}
                  </span>

                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span
                      data-testid="total-unread-badge"
                      className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-gradient-to-r from-indigo-600 to-cyan-500 text-white font-mono-num text-[10px] font-semibold flex items-center justify-center shadow-sm"
                    >
                      {item.badge > 99 ? '99+' : item.badge}
                    </span>
                  )}

                  {item.dot && (
                    <span
                      aria-label="Unseen stories"
                      className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-cyan-400 ring-2 ring-slate-100 dark:ring-slate-950"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Controls */}
        <div className="flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="w-11 h-11 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open Settings"
            title="Settings"
            className="w-11 h-11 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <Settings className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Edit User Profile"
            title={profile.name}
            className="rounded-full p-0.5 hover:ring-2 hover:ring-cyan-400 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <Avatar
              src={profile.avatarUrl}
              initials={initials}
              gradient="from-indigo-600 to-cyan-500"
              alt={profile.name}
              size="sm"
              online={true}
            />
          </button>
        </div>
      </nav>

      {/* Mobile Bottom Navigation Bar */}
      {!mobileHidden && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-16 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-4 items-center px-2"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
                className={`relative min-h-[44px] flex flex-col items-center justify-center gap-1 rounded-xl transition-colors ${
                  isActive
                    ? 'text-indigo-600 dark:text-cyan-400 font-semibold'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <div className="relative">
                  {item.icon}
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-gradient-to-r from-indigo-600 to-cyan-500 text-white font-mono-num text-[10px] font-semibold flex items-center justify-center">
                      {item.badge > 99 ? '99+' : item.badge}
                    </span>
                  )}
                  {item.dot && (
                    <span className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-cyan-400" />
                  )}
                </div>
                <span className="text-[11px] leading-none">{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}
    </>
  );
};
