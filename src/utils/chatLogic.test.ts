import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialDemoState } from '../data/demoData';
import {
  filterAndSortChats,
  formatDuration,
  generateBotReply,
  getPollMetrics,
  getTotalUnreadCount,
  searchMessagesInChat,
  toggleMessageReaction,
  togglePollVote,
} from './chatLogic';

test('filterAndSortChats puts pinned chats first and excludes archived in active view', () => {
  const state = createInitialDemoState();
  const active = filterAndSortChats(state.chats, {
    archived: false,
    filter: 'all',
    searchQuery: '',
  });
  assert.equal(active.some((c) => c.id === 'chat-archived-runners'), false);
  assert.equal(active[0].pinned, true);
  assert.equal(active[1].pinned, true);
});

test('filterAndSortChats filters by folder chips and search query across message content', () => {
  const state = createInitialDemoState();
  const bots = filterAndSortChats(state.chats, {
    archived: false,
    filter: 'bots',
    searchQuery: '',
  });
  assert.equal(bots.length, 1);
  assert.equal(bots[0].id, 'chat-bot');

  const searchResult = filterAndSortChats(state.chats, {
    archived: false,
    filter: 'all',
    searchQuery: 'Sightglass',
  });
  assert.equal(searchResult.length, 1);
  assert.equal(searchResult[0].id, 'chat-liam');

  const archived = filterAndSortChats(state.chats, {
    archived: true,
    filter: 'all',
    searchQuery: '',
  });
  assert.equal(archived.length, 1);
  assert.equal(archived[0].id, 'chat-archived-runners');
});

test('getTotalUnreadCount sums unread counts for non-archived chats', () => {
  const state = createInitialDemoState();
  // Demo data has 2 (group) + 1 (channel) + 2 (liam) = 5
  assert.equal(getTotalUnreadCount(state.chats), 5);
});

test('searchMessagesInChat finds matching message IDs', () => {
  const state = createInitialDemoState();
  const mayaChat = state.chats.find((c) => c.id === 'chat-maya')!;
  const matches = searchMessagesInChat(mayaChat.messages, 'lantern');
  assert.deepEqual(matches, ['m-maya-2']);
});

test('toggleMessageReaction adds and removes user reaction cleanly', () => {
  const state = createInitialDemoState();
  const msg = state.chats[0].messages[0];
  const added = toggleMessageReaction(msg, '🔥', 'me');
  assert.deepEqual(added.reactions?.['🔥'], ['me']);
  const removed = toggleMessageReaction(added, '🔥', 'me');
  assert.equal(removed.reactions?.['🔥'], undefined);
});

test('togglePollVote switches single-choice vote and updates metrics', () => {
  const state = createInitialDemoState();
  const groupChat = state.chats.find((c) => c.id === 'chat-design-group')!;
  const pollMsg = groupChat.messages.find((m) => m.kind === 'poll')!;
  const votedOpt2 = togglePollVote(pollMsg, 'opt-2', 'me');
  const metrics1 = getPollMetrics(votedOpt2.poll!.options);
  assert.equal(metrics1.totalVotes, 5);
  assert.equal(votedOpt2.poll!.options[1].voterIds.includes('me'), true);

  // Switch vote to opt-3
  const switched = togglePollVote(votedOpt2, 'opt-3', 'me');
  assert.equal(switched.poll!.options[1].voterIds.includes('me'), false);
  assert.equal(switched.poll!.options[2].voterIds.includes('me'), true);
});

test('generateBotReply handles /help, /weather, /quote, /time, /ping', () => {
  assert.match(generateBotReply('/help'), /\/weather/);
  assert.match(generateBotReply('/weather Tokyo'), /Tokyo/);
  assert.match(generateBotReply('/quote'), /Maeda/);
  assert.match(generateBotReply('/time', new Date('2026-06-01T12:00:00Z')), /UTC/);
  assert.match(generateBotReply('/ping'), /Pong/);
});

test('formatDuration formats MM:SS accurately', () => {
  assert.equal(formatDuration(0), '00:00');
  assert.equal(formatDuration(65), '01:05');
  assert.equal(formatDuration(842), '14:02');
});
