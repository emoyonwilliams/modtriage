// ModQueue Triage App - src/client/splash.ts
// Built for Reddit Mod Tools Hackathon 2026

type Priority = 'none' | 'low' | 'medium' | 'urgent';

interface QueueItem {
  id: string;
  author: string;
  title: string;
  snippet: string;
  reportReason: string;
  reportCount: number;
  priority: Priority;
  reviewed: boolean;
}

const PRIORITY_ORDER: Priority[] = ['none', 'low', 'medium', 'urgent'];

const PRIORITY_CONFIG: Record<Priority, { label: string; color: string; bg: string; next: Priority }> = {
  none:   { label: '— No Priority', color: '#888',    bg: '#2a2a2a', next: 'low'    },
  low:    { label: '🟢 Low',        color: '#4caf50', bg: '#1a2e1a', next: 'medium' },
  medium: { label: '🟡 Medium',     color: '#ff9800', bg: '#2e2200', next: 'urgent' },
  urgent: { label: '🔴 Urgent',     color: '#f44336', bg: '#2e0a0a', next: 'none'   },
};

// Sample queue data to demo the app
const queueItems: QueueItem[] = [
  {
    id: '1',
    author: 'u/spamuser99',
    title: 'BUY CRYPTO NOW — 10x guaranteed returns!!!',
    snippet: 'This is not financial advice but trust me bro, send 0.1 BTC to...',
    reportReason: 'Spam',
    reportCount: 7,
    priority: 'none',
    reviewed: false,
  },
  {
    id: '2',
    author: 'u/angryredditor',
    title: 'I hate all [group] people and they should leave',
    snippet: 'Honestly these people are the worst and need to be...',
    reportReason: 'Hate Speech',
    reportCount: 12,
    priority: 'none',
    reviewed: false,
  },
  {
    id: '3',
    author: 'u/questionable_poster',
    title: 'Check out my new site (self-promo)',
    snippet: 'Hey everyone, I built this cool thing, link in comments...',
    reportReason: 'Self-Promotion',
    reportCount: 2,
    priority: 'none',
    reviewed: false,
  },
  {
    id: '4',
    author: 'u/oldaccount2009',
    title: 'This subreddit is dying and the mods are incompetent',
    snippet: 'Look at these 5 examples of bad moderation in the last week...',
    reportReason: 'Harassment of Mods',
    reportCount: 3,
    priority: 'none',
    reviewed: false,
  },
  {
    id: '5',
    author: 'u/throwaway_posting',
    title: 'Graphic content warning — real footage of accident',
    snippet: '[Image post] This was taken on Highway 5 yesterday...',
    reportReason: 'Graphic Content',
    reportCount: 19,
    priority: 'none',
    reviewed: false,
  },
];

function cyclePriority(item: QueueItem): void {
  item.priority = PRIORITY_CONFIG[item.priority].next;
}

function getSummary(): { urgent: number; medium: number; low: number; pending: number } {
  const active = queueItems.filter(i => !i.reviewed);
  return {
    urgent: active.filter(i => i.priority === 'urgent').length,
    medium: active.filter(i => i.priority === 'medium').length,
    low:    active.filter(i => i.priority === 'low').length,
    pending: active.filter(i => i.priority === 'none').length,
  };
}

function renderApp(): void {
  const summary = getSummary();
  const total = queueItems.length;
  const reviewed = queueItems.filter(i => i.reviewed).length;

  const html = `
    <div class="app">
      <header class="header">
        <div class="header-title">
          <span class="shield">🛡️</span>
          <h1>ModQueue Triage</h1>
        </div>
        <div class="progress-text">${reviewed}/${total} reviewed</div>
      </header>

      <div class="summary-bar">
        <div class="summary-chip urgent">🔴 ${summary.urgent} Urgent</div>
        <div class="summary-chip medium">🟡 ${summary.medium} Medium</div>
        <div class="summary-chip low">🟢 ${summary.low} Low</div>
        <div class="summary-chip pending">⬜ ${summary.pending} Unsorted</div>
      </div>

      <div class="queue-list">
        ${queueItems.map(item => renderItem(item)).join('')}
      </div>

      ${reviewed === total ? `
        <div class="all-done">
          ✅ All ${total} items reviewed! Queue cleared.
        </div>
      ` : ''}
    </div>
  `;

  document.body.innerHTML = html;
  attachListeners();
}

function renderItem(item: QueueItem): string {
  const cfg = PRIORITY_CONFIG[item.priority];
  const reviewedClass = item.reviewed ? 'item reviewed' : 'item';

  return `
    <div class="${reviewedClass}" id="item-${item.id}" style="border-left: 4px solid ${item.reviewed ? '#444' : cfg.color}; background: ${item.reviewed ? '#1a1a1a' : cfg.bg}">
      <div class="item-header">
        <span class="item-author">${item.author}</span>
        <span class="report-badge" title="${item.reportCount} reports">⚑ ${item.reportCount} reports</span>
      </div>

      <div class="item-title ${item.reviewed ? 'muted' : ''}">${item.title}</div>
      <div class="item-snippet">${item.snippet}</div>

      <div class="item-meta">
        <span class="reason-tag">📋 ${item.reportReason}</span>
        ${item.reviewed ? '<span class="reviewed-badge">✓ Reviewed</span>' : ''}
      </div>

      <div class="item-actions">
        <button
          class="btn-priority"
          data-id="${item.id}"
          data-action="priority"
          style="color: ${cfg.color}; border-color: ${cfg.color}"
          ${item.reviewed ? 'disabled' : ''}
        >
          ${cfg.label} →
        </button>
        <button
          class="btn-review ${item.reviewed ? 'btn-reviewed' : ''}"
          data-id="${item.id}"
          data-action="review"
        >
          ${item.reviewed ? '↩ Undo' : '✓ Mark Reviewed'}
        </button>
      </div>
    </div>
  `;
}

function attachListeners(): void {
  document.querySelectorAll('[data-action]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const target = e.currentTarget as HTMLElement;
      const id = target.dataset.id!;
      const action = target.dataset.action!;
      const item = queueItems.find(i => i.id === id);
      if (!item) return;

      if (action === 'priority') {
        cyclePriority(item);
      } else if (action === 'review') {
        item.reviewed = !item.reviewed;
      }

      renderApp();
    });
  });
}

// CSS styles injected into head
function injectStyles(): void {
  const style = document.createElement('style');
  style.textContent = `
    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background: #0d1117;
      color: #e6edf3;
      min-height: 100vh;
      padding: 0;
    }

    .app {
      max-width: 680px;
      margin: 0 auto;
      padding: 12px;
    }

    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 0 8px;
      border-bottom: 1px solid #30363d;
      margin-bottom: 10px;
    }

    .header-title {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .shield { font-size: 22px; }

    h1 {
      font-size: 18px;
      font-weight: 700;
      color: #ff4500;
    }

    .progress-text {
      font-size: 13px;
      color: #8b949e;
    }

    .summary-bar {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
      margin-bottom: 12px;
    }

    .summary-chip {
      padding: 4px 10px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
    }

    .summary-chip.urgent { background: #2e0a0a; color: #f44336; border: 1px solid #f44336; }
    .summary-chip.medium { background: #2e2200; color: #ff9800; border: 1px solid #ff9800; }
    .summary-chip.low    { background: #1a2e1a; color: #4caf50; border: 1px solid #4caf50; }
    .summary-chip.pending{ background: #1e2228; color: #8b949e; border: 1px solid #30363d; }

    .queue-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .item {
      border-radius: 8px;
      padding: 12px;
      transition: opacity 0.2s;
    }

    .item.reviewed {
      opacity: 0.5;
    }

    .item-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 4px;
    }

    .item-author {
      font-size: 12px;
      color: #8b949e;
    }

    .report-badge {
      font-size: 11px;
      color: #f44336;
      font-weight: 600;
    }

    .item-title {
      font-size: 14px;
      font-weight: 600;
      color: #e6edf3;
      margin-bottom: 4px;
      line-height: 1.3;
    }

    .item-title.muted {
      color: #555;
      text-decoration: line-through;
    }

    .item-snippet {
      font-size: 12px;
      color: #8b949e;
      margin-bottom: 8px;
      line-height: 1.4;
      overflow: hidden;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
    }

    .item-meta {
      display: flex;
      gap: 8px;
      align-items: center;
      margin-bottom: 8px;
    }

    .reason-tag {
      font-size: 11px;
      color: #8b949e;
      background: #161b22;
      padding: 2px 8px;
      border-radius: 4px;
      border: 1px solid #30363d;
    }

    .reviewed-badge {
      font-size: 11px;
      color: #4caf50;
      font-weight: 600;
    }

    .item-actions {
      display: flex;
      gap: 8px;
    }

    .btn-priority {
      flex: 1;
      padding: 6px 10px;
      background: transparent;
      border: 1px solid;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      text-align: center;
    }

    .btn-priority:disabled {
      opacity: 0.3;
      cursor: default;
    }

    .btn-review {
      padding: 6px 14px;
      background: #238636;
      color: #fff;
      border: none;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }

    .btn-review:hover { background: #2ea043; }

    .btn-reviewed {
      background: #21262d;
      color: #8b949e;
    }

    .btn-reviewed:hover { background: #30363d; }

    .all-done {
      margin-top: 20px;
      padding: 16px;
      background: #1a2e1a;
      border: 1px solid #4caf50;
      border-radius: 8px;
      text-align: center;
      color: #4caf50;
      font-weight: 600;
      font-size: 15px;
    }
  `;
  document.head.appendChild(style);
}

// Boot the app
injectStyles();
renderApp();