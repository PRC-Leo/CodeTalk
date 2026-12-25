(() => {
  /* ========================================================================
     1. Seed Data & Current Session
     ======================================================================== */
  const session = window.CodeTalkAuth ? window.CodeTalkAuth.loadSession() : null;
  const currentAccount = session && session.account ? session.account : 'neon';

  const USERS = {
    leo: {
      id: 'leo',
      name: 'leo',
      role: '项目发起人 · 全栈架构',
      badge: 'OWNER',
      badgeClass: 'owner',
      color: '#4a154b',
      initials: 'LE',
      status: 'online'
    },
    luna: {
      id: 'luna',
      name: 'luna',
      role: '后端与数据库工程师',
      badge: '',
      badgeClass: '',
      color: '#1164a3',
      initials: 'LU',
      status: 'online'
    },
    [currentAccount]: {
      id: currentAccount,
      name: currentAccount,
      role: '界面与交互设计 (你)',
      badge: '',
      badgeClass: '',
      color: '#007a5a',
      initials: currentAccount.slice(0, 2).toUpperCase(),
      status: (session && session.status) || 'online'
    },
    bot: {
      id: 'bot',
      name: 'CodeTalk Bot',
      role: 'CI/CD 与告警机器人',
      badge: 'APP',
      badgeClass: 'app',
      color: '#6b4fbb',
      initials: 'CT',
      status: 'online'
    },
    alex: {
      id: 'alex',
      name: 'alex',
      role: '安全审计与测试',
      badge: '',
      badgeClass: '',
      color: '#b75c1d',
      initials: 'AL',
      status: 'away'
    }
  };

  const CHANNELS = [
    {
      id: 'general',
      type: 'channel',
      isPrivate: false,
      name: 'general',
      topic: '全员公告与 CodeTalk 项目公共大厅',
      starred: false,
      unread: 0,
      members: ['leo', 'luna', currentAccount, 'alex', 'bot']
    },
    {
      id: 'core-dev',
      type: 'channel',
      isPrivate: false,
      name: 'core-dev',
      topic: 'HTTPS / Express SSE 核心架构、数据库与双层密码加密讨论',
      starred: true,
      unread: 0,
      members: ['leo', 'luna', currentAccount, 'bot']
    },
    {
      id: 'frontend-ui',
      type: 'channel',
      isPrivate: false,
      name: 'frontend-ui',
      topic: '暗色设计系统、组件规范与交互验收',
      starred: false,
      unread: 3,
      members: ['leo', currentAccount, 'alex']
    },
    {
      id: 'deploy-ops',
      type: 'channel',
      isPrivate: false,
      name: 'deploy-ops',
      topic: 'TLS 证书轮换、MariaDB 连接池监控与构建流水线',
      starred: false,
      unread: 0,
      members: ['leo', 'luna', 'bot']
    },
    {
      id: 'security-audit',
      type: 'channel',
      isPrivate: true,
      name: 'security-audit',
      topic: '零明文认证链路、限流策略与安全审查记录',
      starred: false,
      unread: 1,
      members: ['leo', 'luna', 'alex', currentAccount]
    },
    // Direct Messages
    {
      id: 'dm-leo',
      type: 'dm',
      peerId: 'leo',
      name: 'leo',
      topic: '与 leo 的私信对话',
      starred: false,
      unread: 0,
      members: ['leo', currentAccount]
    },
    {
      id: 'dm-luna',
      type: 'dm',
      peerId: 'luna',
      name: 'luna',
      topic: '与 luna 的私信对话',
      starred: false,
      unread: 1,
      members: ['luna', currentAccount]
    },
    {
      id: 'dm-bot',
      type: 'dm',
      peerId: 'bot',
      name: 'CodeTalk Bot',
      topic: '系统通知与构建日志推送',
      starred: false,
      unread: 0,
      members: ['bot', currentAccount]
    },
    {
      id: 'dm-self',
      type: 'dm',
      peerId: currentAccount,
      name: `${currentAccount} (你)`,
      topic: '个人草稿、命令备忘与代码片段收藏',
      starred: false,
      unread: 0,
      members: [currentAccount]
    }
  ];

  const MESSAGES = {
    general: [
      {
        id: 'm-gen-1',
        author: 'leo',
        date: '昨天',
        time: '18:20',
        text: '欢迎来到 **CodeTalk HQ**。这里是全员默认大厅，项目规格已固定在 `SPEC.md`，后端重新规划前我们先完成前端工作台视觉验收。',
        reactions: [
          { emoji: '🚀', count: 4, reacted: true },
          { emoji: '👀', count: 2, reacted: false }
        ],
        saved: false,
        replies: []
      },
      {
        id: 'm-gen-2',
        author: 'bot',
        date: '今天',
        time: '09:00',
        text: '每日环境自检通过：MariaDB 目标库 `codetalk-data`、`certs/` TLS 路径校验配置就绪。',
        reactions: [{ emoji: '✅', count: 2, reacted: false }],
        saved: false,
        replies: []
      }
    ],
    'core-dev': [
      {
        id: 'm-core-1',
        author: 'leo',
        date: '今天',
        time: '13:42',
        text: '旧版后端源码已经清空准备重写。@' + currentAccount + ' 这边先把新版暗色工作台界面做出来，方便我们对齐聊天流、子主题和侧栏交互。',
        reactions: [
          { emoji: '👍', count: 3, reacted: true },
          { emoji: '🔥', count: 2, reacted: false }
        ],
        saved: true,
        replies: [
          {
            id: 'r-core-1',
            author: currentAccount,
            time: '13:45',
            text: '收到！四层布局已按暗色规范重建：`#121016` 顶栏 + `#19171D` 频道侧栏 + `#1A1D21` 主聊天区 + 右侧子主题抽屉。'
          },
          {
            id: 'r-core-2',
            author: 'luna',
            time: '13:48',
            text: '很舒服，对比度比之前霓虹玻璃风耐看多了，长时间看代码片段不累眼。'
          }
        ]
      },
      {
        id: 'm-core-2',
        author: 'luna',
        date: '今天',
        time: '13:56',
        text: '顺手同步一下认证链路约定：前端仍保持 `SHA-256(密码:账号)`，明文密码绝不离开浏览器：',
        reactions: [{ emoji: '🔐', count: 3, reacted: false }],
        saved: false,
        replies: []
      },
      {
        id: 'm-core-3',
        author: 'luna',
        date: '今天',
        time: '13:57',
        text: '```js\nconst payload = `${password}:${account}`;\nconst passwordHash = await computeClientHash(password, account);\n// POST /api/auth/login -> { account, passwordHash }\n```',
        reactions: [{ emoji: '💯', count: 2, reacted: true }],
        saved: true,
        replies: [
          {
            id: 'r-core-3',
            author: 'alex',
            time: '14:03',
            text: '确认下，`login.html` 和 `register.html` 表单提交前还是统一走 `SHA-256(密码:账号)` 吧？'
          },
          {
            id: 'r-core-4',
            author: currentAccount,
            time: '14:05',
            text: '是的，明文密码不出浏览器，登录注册完成后直接进入工作台。'
          },
          {
            id: 'r-core-5',
            author: 'leo',
            time: '14:09',
            text: '完美，等会儿我把新后端接口文档也按这个契约接上。'
          }
        ]
      },
      {
        id: 'm-core-4',
        author: 'bot',
        date: '今天',
        time: '14:15',
        text: '> **SPEC.md** 契约提醒：所有数据库表统一使用 `codetalk-` 前缀，SQL 查询一律参数化。',
        attachment: {
          ext: 'SPEC',
          name: 'SPEC.md · 接口与数据库规格',
          sub: '251 行 · Markdown · 本地仓库已同步'
        },
        reactions: [{ emoji: '📌', count: 1, reacted: false }],
        saved: false,
        replies: []
      }
    ],
    'frontend-ui': [
      {
        id: 'm-ui-1',
        author: 'alex',
        date: '今天',
        time: '11:12',
        text: '@' + currentAccount + ' 暗色主题下输入框聚焦态和悬停悬浮工具栏（Hover Action Bar）很关键，记得加上。',
        reactions: [{ emoji: '✨', count: 2, reacted: false }],
        saved: false,
        replies: []
      },
      {
        id: 'm-ui-2',
        author: 'leo',
        date: '今天',
        time: '11:18',
        text: '还有 `Ctrl + K` 快捷搜索弹窗和 `+ 创建频道` 模态框，交互状态记得一并接通。',
        reactions: [{ emoji: '👍', count: 2, reacted: true }],
        saved: false,
        replies: []
      },
      {
        id: 'm-ui-3',
        author: 'leo',
        date: '今天',
        time: '11:19',
        text: '对了，登录页和注册页也一起统一下风格，别再用粒子特效背景了。',
        reactions: [{ emoji: '🙌', count: 3, reacted: false }],
        saved: false,
        replies: []
      }
    ],
    'deploy-ops': [
      {
        id: 'm-ops-1',
        author: 'bot',
        date: '今天',
        time: '10:05',
        text: '```bash\n# 本地运行配置检查\nconfig.json -> https://0.0.0.0:3443\n.env        -> DB_USER / DB_PASSWORD / JWT_SECRET\n```',
        reactions: [{ emoji: '✅', count: 1, reacted: false }],
        saved: false,
        replies: []
      }
    ],
    'security-audit': [
      {
        id: 'm-sec-1',
        author: 'alex',
        date: '今天',
        time: '12:30',
        text: '私密频道已建立，后续登录接口限流（`express-rate-limit`）与 JWT 握手鉴权审查结论统一沉淀在这里。',
        reactions: [{ emoji: '🛡️', count: 2, reacted: false }],
        saved: false,
        replies: []
      }
    ],
    'dm-leo': [
      {
        id: 'm-dm-leo-1',
        author: 'leo',
        date: '今天',
        time: '13:30',
        text: '新界面写完后我直接点开看看效果，重点看暗色层次、代码块样式和 Thread 抽屉。',
        reactions: [{ emoji: '👌', count: 1, reacted: true }],
        saved: false,
        replies: []
      }
    ],
    'dm-luna': [
      {
        id: 'm-dm-luna-1',
        author: 'luna',
        date: '今天',
        time: '14:18',
        text: '嗨 @' + currentAccount + '，后端接口和表结构规划都在 `PLAN.md` 里对齐了，有细节随时这里聊。',
        reactions: [],
        saved: false,
        replies: []
      }
    ],
    'dm-bot': [
      {
        id: 'm-dm-bot-1',
        author: 'bot',
        date: '今天',
        time: '09:30',
        text: '我是 **CodeTalk Bot**，负责同步频道通知、代码片段提醒与系统状态。',
        reactions: [],
        saved: false,
        replies: []
      }
    ],
    'dm-self': [
      {
        id: 'm-dm-self-1',
        author: currentAccount,
        date: '今天',
        time: '10:00',
        text: '个人备忘：按 `Ctrl + K` 可以快速搜索所有频道和消息。',
        reactions: [],
        saved: true,
        replies: []
      }
    ]
  };

  const QUICK_EMOJIS = ['👍', '🚀', '👀', '🔥', '✅', '💯', '🎉', '❤️', '🙌', '🔐', '⚡', '🐛', '📌', '💡', '🤔', '😄', '👏', '🛠️'];

  const MOCK_REPLIES = [
    '收到！这条消息在暗色消息流里显示很清晰。',
    '赞同，等后端接口重建好后可以直接接到 Express REST 发消息和 SSE `message:new` 推送。',
    '已记下，我在子主题里再补一条细节。',
    '看上去没问题 👍 需要的话我这边同步更新一下测试数据。'
  ];

  /* ========================================================================
     2. Application State
     ======================================================================== */
  const state = {
    activeChannelId: 'core-dev',
    activeView: 'channel', // 'channel' | 'threads' | 'activity' | 'saved'
    drawerMode: window.innerWidth >= 1180 ? 'thread' : null, // 'thread' | 'details' | null
    activeThreadRef: window.innerWidth >= 1180 ? { channelId: 'core-dev', messageId: 'm-core-3' } : null,
    history: ['core-dev'],
    historyIndex: 0,
    userStatus: (session && session.status) || 'online',
    pendingAttachment: null
  };

  /* ========================================================================
     3. DOM References
     ======================================================================== */
  const el = {
    channelList: document.getElementById('channel-list'),
    dmList: document.getElementById('dm-list'),
    messageStream: document.getElementById('message-stream'),
    chatHeaderPrefix: document.getElementById('chat-header-prefix'),
    chatHeaderName: document.getElementById('chat-header-name'),
    chatHeaderTopic: document.getElementById('chat-header-topic'),
    channelStarBtn: document.getElementById('channel-star-btn'),
    headerAvatarStack: document.getElementById('header-avatar-stack'),
    headerMemberCount: document.getElementById('header-member-count'),
    toggleDetailsBtn: document.getElementById('toggle-details-btn'),
    composerWrap: document.getElementById('composer-wrap'),
    composerInput: document.getElementById('composer-input'),
    sendBtn: document.getElementById('send-btn'),
    typingBar: document.getElementById('typing-bar'),
    emojiPopover: document.getElementById('emoji-popover'),
    emojiGrid: document.getElementById('emoji-grid'),
    rightDrawer: document.getElementById('right-drawer'),
    drawerTitle: document.getElementById('drawer-title'),
    drawerSubtitle: document.getElementById('drawer-subtitle'),
    drawerBody: document.getElementById('drawer-body'),
    drawerComposer: document.getElementById('drawer-composer'),
    threadInput: document.getElementById('thread-input'),
    threadSendBtn: document.getElementById('thread-send-btn'),
    historyBackBtn: document.getElementById('history-back-btn'),
    historyForwardBtn: document.getElementById('history-forward-btn'),
    railDmBadge: document.getElementById('rail-dm-badge'),
    railActivityBadge: document.getElementById('rail-activity-badge'),
    sidebarActivityPill: document.getElementById('sidebar-activity-pill'),
    sidebarCurrentUser: document.getElementById('sidebar-current-user'),
    railUserAvatar: document.getElementById('rail-user-avatar'),
    railUserPresence: document.getElementById('rail-user-presence'),
    popoverUserAvatar: document.getElementById('popover-user-avatar'),
    popoverUserName: document.getElementById('popover-user-name'),
    popoverStatusDot: document.getElementById('popover-status-dot'),
    popoverStatusText: document.getElementById('popover-status-text'),
    userPopover: document.getElementById('user-popover'),
    searchModal: document.getElementById('search-modal'),
    quickSearchInput: document.getElementById('quick-search-input'),
    quickSearchResults: document.getElementById('quick-search-results'),
    createChannelModal: document.getElementById('create-channel-modal'),
    createChannelForm: document.getElementById('create-channel-form'),
    sidebar: document.getElementById('sidebar'),
    toastContainer: document.getElementById('toast-container'),
    topbarLoginLink: document.getElementById('topbar-login-link')
  };

  /* ========================================================================
     4. Helpers & Markdown-like Rich Formatter
     ======================================================================== */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function nowHHMM() {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  function getUser(id) {
    return USERS[id] || {
      id,
      name: id,
      role: '成员',
      badge: '',
      badgeClass: '',
      color: '#4e545c',
      initials: String(id).slice(0, 2).toUpperCase(),
      status: 'online'
    };
  }

  function getChannel(id) {
    return CHANNELS.find((c) => c.id === id);
  }

  function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    el.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.2s ease';
      setTimeout(() => toast.remove(), 220);
    }, 2400);
  }

  function formatInline(text) {
    let html = escapeHtml(text);
    // Inline code first
    html = html.replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>');
    // Bold
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    // Italic
    html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    // Strikethrough
    html = html.replace(/~~([^~]+)~~/g, '<del>$1</del>');
    // @mentions
    html = html.replace(/@([a-zA-Z0-9_-]+)/g, '<span class="msg-mention">@$1</span>');
    return html;
  }

  function renderRichText(raw) {
    const parts = [];
    const regex = /```([a-zA-Z0-9_-]*)\n?([\s\S]*?)```/g;
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(raw)) !== null) {
      if (match.index > lastIndex) {
        parts.push({ type: 'text', value: raw.slice(lastIndex, match.index) });
      }
      parts.push({ type: 'code', lang: match[1] || 'code', value: match[2].replace(/\n$/, '') });
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < raw.length) {
      parts.push({ type: 'text', value: raw.slice(lastIndex) });
    }

    return parts
      .map((part) => {
        if (part.type === 'code') {
          const codeId = 'cb-' + Math.random().toString(36).slice(2, 9);
          return `<div class="code-block-card"><div class="code-block-head"><span>${escapeHtml(part.lang)}</span><button class="code-copy-btn" type="button" data-copy-code="${codeId}">复制代码</button></div><pre id="${codeId}">${escapeHtml(part.value)}</pre></div>`;
        }
        const trimmed = part.value.replace(/^\n+|\n+$/g, '');
        if (!trimmed) return '';
        const lines = trimmed.split('\n');
        return lines
          .map((line) => {
            if (line.startsWith('> ')) {
              return `<div class="msg-quote">${formatInline(line.slice(2))}</div>`;
            }
            return `<div class="msg-line">${formatInline(line) || '&nbsp;'}</div>`;
          })
          .join('');
      })
      .join('');
  }

  function renderAvatar(user, sizeClass = 'avatar-md') {
    return `<span class="avatar ${sizeClass}" style="background:${user.color};">${escapeHtml(user.initials)}</span>`;
  }

  /* ========================================================================
     5. Rendering: User Profile, Sidebar, Header, Message Stream, Drawer
     ======================================================================== */
  function syncUserIdentityUI() {
    const me = getUser(currentAccount);
    el.sidebarCurrentUser.textContent = `@${me.name}`;
    el.railUserAvatar.textContent = me.initials;
    el.railUserAvatar.style.background = me.color;
    el.popoverUserAvatar.textContent = me.initials;
    el.popoverUserAvatar.style.background = me.color;
    el.popoverUserName.textContent = me.name;
    el.topbarLoginLink.textContent = session ? `已登录: ${me.name}` : '切换登录';

    const statusMeta = {
      online: { label: '在线 · 专注编码中', cls: 'online' },
      away: { label: '暂时离开', cls: 'away' },
      dnd: { label: '勿扰模式 · 通知已暂停', cls: 'dnd' }
    }[state.userStatus] || { label: '在线', cls: 'online' };

    el.railUserPresence.className = `rail-user-presence ${statusMeta.cls}`;
    el.popoverStatusDot.className = `status-dot ${statusMeta.cls}`;
    el.popoverStatusText.textContent = statusMeta.label;
  }

  function updateRailAndBadges() {
    const dmUnread = CHANNELS.filter((c) => c.type === 'dm').reduce((sum, c) => sum + (c.unread || 0), 0);
    el.railDmBadge.style.display = dmUnread > 0 ? 'inline-flex' : 'none';
    el.railDmBadge.textContent = String(dmUnread);

    const mentionCount = getActivityMessages().length;
    el.railActivityBadge.style.display = mentionCount > 0 ? 'inline-flex' : 'none';
    el.railActivityBadge.textContent = String(mentionCount);
    el.sidebarActivityPill.style.display = mentionCount > 0 ? 'inline-flex' : 'none';
    el.sidebarActivityPill.textContent = String(mentionCount);

    document.querySelectorAll('.rail-item').forEach((btn) => {
      const r = btn.dataset.rail;
      const active =
        (r === 'home' && state.activeView === 'channel' && getChannel(state.activeChannelId)?.type === 'channel') ||
        (r === 'dms' && state.activeView === 'channel' && getChannel(state.activeChannelId)?.type === 'dm') ||
        (r === 'activity' && state.activeView === 'activity') ||
        (r === 'saved' && state.activeView === 'saved');
      btn.classList.toggle('active', Boolean(active));
    });

    document.querySelectorAll('[data-special-view]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.specialView === state.activeView);
    });

    el.historyBackBtn.disabled = state.historyIndex <= 0;
    el.historyForwardBtn.disabled = state.historyIndex >= state.history.length - 1;
  }

  function renderSidebar() {
    const channels = CHANNELS.filter((c) => c.type === 'channel');
    const dms = CHANNELS.filter((c) => c.type === 'dm');

    el.channelList.innerHTML = channels
      .map((ch) => {
        const isActive = state.activeView === 'channel' && state.activeChannelId === ch.id;
        const prefix = ch.isPrivate
          ? '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>'
          : '#';
        return `
          <button class="channel-item ${isActive ? 'active' : ''} ${ch.unread > 0 ? 'unread' : ''}" data-channel-id="${ch.id}" type="button">
            <span class="channel-item-left">
              <span class="channel-prefix">${prefix}</span>
              <span class="channel-name">${escapeHtml(ch.name)}</span>
            </span>
            ${ch.unread > 0 ? `<span class="channel-unread-pill">${ch.unread}</span>` : ''}
          </button>
        `;
      })
      .join('');

    el.dmList.innerHTML = dms
      .map((dm) => {
        const isActive = state.activeView === 'channel' && state.activeChannelId === dm.id;
        const peer = getUser(dm.peerId);
        return `
          <button class="channel-item ${isActive ? 'active' : ''} ${dm.unread > 0 ? 'unread' : ''}" data-channel-id="${dm.id}" type="button">
            <span class="channel-item-left">
              <span class="dm-avatar-wrap">
                ${renderAvatar(peer, 'avatar-sm')}
                <span class="dm-status-dot ${peer.status === 'away' ? 'away' : ''}"></span>
              </span>
              <span class="channel-name">${escapeHtml(dm.name)}</span>
              ${peer.badge ? `<span class="tag-badge ${peer.badgeClass}">${peer.badge}</span>` : ''}
            </span>
            ${dm.unread > 0 ? `<span class="channel-unread-pill">${dm.unread}</span>` : ''}
          </button>
        `;
      })
      .join('');

    updateRailAndBadges();
  }

  function renderHeader() {
    if (state.activeView !== 'channel') {
      const viewMap = {
        threads: { prefix: '💬', name: '全部子主题', topic: '聚合展示所有包含回复讨论的主题串' },
        activity: { prefix: '@', name: '提及与回应', topic: '查看 @' + currentAccount + ' 的提及通知与关键讨论' },
        saved: { prefix: '🔖', name: '已收藏消息', topic: '稍后处理的重点技术决策与代码片段' }
      };
      const meta = viewMap[state.activeView];
      el.chatHeaderPrefix.textContent = meta.prefix;
      el.chatHeaderName.textContent = meta.name;
      el.chatHeaderTopic.textContent = meta.topic;
      el.channelStarBtn.style.display = 'none';
      el.toggleDetailsBtn.style.display = 'none';
      el.composerWrap.style.display = 'none';
      return;
    }

    const ch = getChannel(state.activeChannelId);
    if (!ch) return;

    el.channelStarBtn.style.display = 'inline-flex';
    el.toggleDetailsBtn.style.display = 'inline-flex';
    el.composerWrap.style.display = 'block';

    el.chatHeaderPrefix.textContent = ch.type === 'dm' ? '@' : ch.isPrivate ? '🔒' : '#';
    el.chatHeaderName.textContent = ch.name;
    el.chatHeaderTopic.textContent = ch.topic;
    el.channelStarBtn.classList.toggle('starred', Boolean(ch.starred));
    el.channelStarBtn.querySelector('polygon').setAttribute('fill', ch.starred ? '#f2c744' : 'none');

    const previewMembers = ch.members.slice(0, 3).map(getUser);
    el.headerAvatarStack.innerHTML = previewMembers.map((u) => renderAvatar(u, 'avatar-sm')).join('');
    el.headerMemberCount.textContent = String(ch.members.length);
    el.toggleDetailsBtn.classList.toggle('active', state.drawerMode === 'details');

    const targetLabel = ch.type === 'dm' ? ch.name : `#${ch.name}`;
    el.composerInput.placeholder = `发送消息至 ${targetLabel}`;
  }

  function buildMessageRowHtml(msg, channelId, { compact = false, showChannelLabel = false, inDrawer = false } = {}) {
    const user = getUser(msg.author);
    const isMentioned = msg.text.includes(`@${currentAccount}`) && msg.author !== currentAccount;
    const ch = getChannel(channelId);

    const reactionsHtml =
      msg.reactions && msg.reactions.length
        ? `<div class="msg-reactions">
            ${msg.reactions
              .map(
                (r) =>
                  `<button class="reaction-pill ${r.reacted ? 'active' : ''}" type="button" data-action="react" data-channel-id="${channelId}" data-msg-id="${msg.id}" data-emoji="${r.emoji}">
                    <span>${r.emoji}</span><span>${r.count}</span>
                  </button>`
              )
              .join('')}
          </div>`
        : '';

    const replies = msg.replies || [];
    let threadBarHtml = '';
    if (!inDrawer && replies.length > 0) {
      const replyAuthors = [...new Set(replies.map((r) => r.author))].slice(0, 3).map(getUser);
      const lastReply = replies[replies.length - 1];
      threadBarHtml = `
        <button class="thread-bar" type="button" data-action="open-thread" data-channel-id="${channelId}" data-msg-id="${msg.id}">
          <span class="avatar-stack">${replyAuthors.map((u) => renderAvatar(u, 'avatar-sm')).join('')}</span>
          <span class="thread-bar-count">${replies.length} 条回复</span>
          <span class="thread-bar-meta">最后回复于 今天 ${escapeHtml(lastReply.time)}</span>
          <span class="thread-bar-arrow">查看主题 →</span>
        </button>
      `;
    }

    const attachmentHtml = msg.attachment
      ? `<div class="file-attachment">
          <div class="file-attachment-icon">${escapeHtml(msg.attachment.ext)}</div>
          <div class="file-attachment-meta">
            <div class="file-attachment-name">${escapeHtml(msg.attachment.name)}</div>
            <div class="file-attachment-sub">${escapeHtml(msg.attachment.sub)}</div>
          </div>
        </div>`
      : '';

    const hoverBarHtml = inDrawer
      ? ''
      : `<div class="msg-hover-actions" role="toolbar" aria-label="消息操作">
          <button class="hover-action-btn" type="button" title="点赞 👍" data-action="react" data-channel-id="${channelId}" data-msg-id="${msg.id}" data-emoji="👍">👍</button>
          <button class="hover-action-btn" type="button" title="火箭 🚀" data-action="react" data-channel-id="${channelId}" data-msg-id="${msg.id}" data-emoji="🚀">🚀</button>
          <button class="hover-action-btn" type="button" title="在主题中回复" data-action="open-thread" data-channel-id="${channelId}" data-msg-id="${msg.id}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          </button>
          <button class="hover-action-btn" type="button" title="${msg.saved ? '取消收藏' : '收藏消息'}" data-action="toggle-save" data-channel-id="${channelId}" data-msg-id="${msg.id}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="${msg.saved ? '#e8912d' : 'none'}" stroke="${msg.saved ? '#e8912d' : 'currentColor'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
          </button>
          <button class="hover-action-btn" type="button" title="复制文本" data-action="copy-msg" data-channel-id="${channelId}" data-msg-id="${msg.id}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
          </button>
        </div>`;

    return `
      <article class="msg-row ${compact ? 'compact' : ''} ${isMentioned && !inDrawer ? 'mentioned' : ''}" data-msg-id="${msg.id}" data-channel-id="${channelId}">
        ${hoverBarHtml}
        <div class="msg-gutter">
          ${compact ? `<span class="msg-compact-time">${escapeHtml(msg.time)}</span>` : renderAvatar(user, 'avatar-md')}
        </div>
        <div class="msg-content">
          ${msg.saved && !inDrawer ? '<div class="msg-saved-indicator">🔖 已收藏至稍后处理</div>' : ''}
          ${
            compact
              ? ''
              : `<div class="msg-header">
                  <span class="msg-author" data-action="open-dm" data-user-id="${user.id}">${escapeHtml(user.name)}</span>
                  ${user.badge ? `<span class="tag-badge ${user.badgeClass}">${user.badge}</span>` : ''}
                  <span class="msg-time">${escapeHtml(msg.time)}</span>
                  ${
                    showChannelLabel && ch
                      ? `<button class="tag-badge" type="button" data-action="jump-channel" data-channel-id="${ch.id}" data-msg-id="${msg.id}">来自 ${ch.type === 'dm' ? '@' : '#'}${escapeHtml(ch.name)}</button>`
                      : ''
                  }
                </div>`
          }
          <div class="msg-body">${renderRichText(msg.text)}</div>
          ${attachmentHtml}
          ${reactionsHtml}
          ${threadBarHtml}
        </div>
      </article>
    `;
  }

  function getActivityMessages() {
    const items = [];
    Object.entries(MESSAGES).forEach(([channelId, list]) => {
      list.forEach((msg) => {
        if (msg.text.includes(`@${currentAccount}`) && msg.author !== currentAccount) {
          items.push({ channelId, msg });
        }
      });
    });
    return items;
  }

  function renderMessages({ scrollToBottom = true } = {}) {
    if (state.activeView !== 'channel') {
      let items = [];
      let emptyHint = '';
      if (state.activeView === 'threads') {
        Object.entries(MESSAGES).forEach(([channelId, list]) => {
          list.forEach((msg) => {
            if (msg.replies && msg.replies.length > 0) items.push({ channelId, msg });
          });
        });
        emptyHint = '暂时还没有子主题讨论。悬停任意消息即可发起主题回复。';
      } else if (state.activeView === 'activity') {
        items = getActivityMessages();
        emptyHint = '暂无新的 @提及通知。';
      } else if (state.activeView === 'saved') {
        Object.entries(MESSAGES).forEach(([channelId, list]) => {
          list.forEach((msg) => {
            if (msg.saved) items.push({ channelId, msg });
          });
        });
        emptyHint = '还没有收藏的消息。点击消息右上角书签图标即可收藏。';
      }

      el.messageStream.innerHTML =
        items.length === 0
          ? `<div class="channel-hero"><p>${emptyHint}</p></div>`
          : `<div class="view-banner"><span>共 ${items.length} 条记录，点击来源标签或回复条可直接跳转对应频道</span><button class="btn-secondary" type="button" id="return-last-channel-btn">返回当前频道</button></div>` +
            items.map(({ channelId, msg }) => buildMessageRowHtml(msg, channelId, { showChannelLabel: true })).join('');
      return;
    }

    const ch = getChannel(state.activeChannelId);
    const list = MESSAGES[state.activeChannelId] || [];

    const heroBadge = ch.type === 'dm' ? renderAvatar(getUser(ch.peerId), 'avatar-lg') : `<div class="channel-hero-badge">${ch.isPrivate ? '🔒' : '#'}</div>`;
    const heroTitle = ch.type === 'dm' ? ch.name : `# ${ch.name}`;
    const heroDesc =
      ch.type === 'dm'
        ? `这是你与 ${ch.name} 的私信空间，支持文本、代码块与子主题讨论。`
        : `${ch.topic}。本频道共有 ${ch.members.length} 名成员。`;

    let html = `
      <div class="channel-hero">
        ${heroBadge}
        <h1>${escapeHtml(heroTitle)}</h1>
        <p>${escapeHtml(heroDesc)}</p>
      </div>
    `;

    let lastDate = null;
    let lastAuthor = null;

    list.forEach((msg) => {
      if (msg.date !== lastDate) {
        html += `<div class="date-divider"><span class="date-pill">${escapeHtml(msg.date)}</span></div>`;
        lastDate = msg.date;
        lastAuthor = null;
      }
      const compact = lastAuthor === msg.author && !msg.saved;
      html += buildMessageRowHtml(msg, state.activeChannelId, { compact });
      lastAuthor = msg.author;
    });

    el.messageStream.innerHTML = html;

    if (scrollToBottom) {
      el.messageStream.scrollTop = el.messageStream.scrollHeight;
    }
  }

  function renderDrawer() {
    if (!state.drawerMode) {
      el.rightDrawer.classList.add('hidden');
      el.toggleDetailsBtn.classList.remove('active');
      return;
    }

    el.rightDrawer.classList.remove('hidden');

    if (state.drawerMode === 'details') {
      const ch = getChannel(state.activeChannelId);
      el.drawerTitle.textContent = ch.type === 'dm' ? '成员信息' : '频道详情';
      el.drawerSubtitle.textContent = ch.type === 'dm' ? ch.name : `#${ch.name}`;
      el.drawerComposer.style.display = 'none';
      el.toggleDetailsBtn.classList.add('active');

      const membersHtml = ch.members
        .map((uid) => {
          const u = getUser(uid);
          return `
            <button class="member-list-item" type="button" data-action="open-dm" data-user-id="${u.id}">
              <span class="member-list-left">
                ${renderAvatar(u, 'avatar-md')}
                <span>
                  <span class="member-name">${escapeHtml(u.name)} ${u.badge ? `<span class="tag-badge ${u.badgeClass}">${u.badge}</span>` : ''}</span>
                  <span class="member-role">${escapeHtml(u.role)}</span>
                </span>
              </span>
              <span class="status-dot ${u.status === 'away' ? 'away' : 'online'}"></span>
            </button>
          `;
        })
        .join('');

      el.drawerBody.innerHTML = `
        <div class="details-card">
          <div class="details-card-label">主题描述</div>
          <div class="details-card-value">${escapeHtml(ch.topic)}</div>
        </div>
        <div class="details-card">
          <div class="details-card-label">传输与存储规格</div>
          <div class="details-card-value">HTTPS TLS 1.3 · 前端 SHA-256 + 后端 bcryptjs · MariaDB <code class="inline-code">codetalk-data</code></div>
        </div>
        <div style="padding: 6px 16px 4px; font-size: 12px; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">
          频道成员 (${ch.members.length}) · 点击发私信
        </div>
        ${membersHtml}
      `;
      return;
    }

    if (state.drawerMode === 'thread' && state.activeThreadRef) {
      const { channelId, messageId } = state.activeThreadRef;
      const ch = getChannel(channelId);
      const list = MESSAGES[channelId] || [];
      const parentMsg = list.find((m) => m.id === messageId);
      if (!parentMsg) {
        state.drawerMode = null;
        renderDrawer();
        return;
      }

      el.drawerTitle.textContent = '子主题';
      el.drawerSubtitle.textContent = ch ? (ch.type === 'dm' ? ch.name : `#${ch.name}`) : '';
      el.drawerComposer.style.display = 'block';
      el.toggleDetailsBtn.classList.remove('active');

      const replies = parentMsg.replies || [];
      const repliesHtml = replies
        .map((r) => buildMessageRowHtml({ ...r, reactions: [], replies: [] }, channelId, { inDrawer: true }))
        .join('');

      el.drawerBody.innerHTML = `
        ${buildMessageRowHtml(parentMsg, channelId, { inDrawer: true })}
        <div class="thread-reply-divider">${replies.length} 条回复</div>
        ${repliesHtml || '<div style="padding: 8px 16px; font-size: 13px; color: var(--text-muted);">暂无回复，在下方输入第一条主题讨论。</div>'}
      `;
      el.drawerBody.scrollTop = el.drawerBody.scrollHeight;
    }
  }

  function renderAll({ scrollToBottom = true } = {}) {
    syncUserIdentityUI();
    renderSidebar();
    renderHeader();
    renderMessages({ scrollToBottom });
    renderDrawer();
  }

  /* ========================================================================
     6. Core Interactions
     ======================================================================== */
  function selectChannel(channelId, { pushHistory = true, flashMsgId = null } = {}) {
    const ch = getChannel(channelId);
    if (!ch) return;

    state.activeView = 'channel';
    state.activeChannelId = channelId;
    ch.unread = 0;

    if (pushHistory && state.history[state.historyIndex] !== channelId) {
      state.history = state.history.slice(0, state.historyIndex + 1);
      state.history.push(channelId);
      state.historyIndex = state.history.length - 1;
    }

    el.sidebar.classList.remove('mobile-open');
    renderAll({ scrollToBottom: !flashMsgId });

    if (flashMsgId) {
      const target = el.messageStream.querySelector(`[data-msg-id="${flashMsgId}"]`);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        target.classList.add('highlight-flash');
      }
    }
    el.composerInput.focus();
  }

  function openDmWithUser(userId) {
    let dm = CHANNELS.find((c) => c.type === 'dm' && c.peerId === userId);
    if (!dm) {
      const u = getUser(userId);
      dm = {
        id: `dm-${userId}`,
        type: 'dm',
        peerId: userId,
        name: u.name,
        topic: `与 ${u.name} 的私信对话`,
        starred: false,
        unread: 0,
        members: [userId, currentAccount]
      };
      CHANNELS.push(dm);
      MESSAGES[dm.id] = [];
    }
    selectChannel(dm.id);
  }

  function openThread(channelId, messageId) {
    state.drawerMode = 'thread';
    state.activeThreadRef = { channelId, messageId };
    renderDrawer();
    el.threadInput.focus();
  }

  function toggleReaction(channelId, messageId, emoji) {
    const list = MESSAGES[channelId] || [];
    const msg = list.find((m) => m.id === messageId);
    if (!msg) return;
    msg.reactions = msg.reactions || [];
    const existing = msg.reactions.find((r) => r.emoji === emoji);
    if (existing) {
      if (existing.reacted) {
        existing.count -= 1;
        existing.reacted = false;
        if (existing.count <= 0) {
          msg.reactions = msg.reactions.filter((r) => r.emoji !== emoji);
        }
      } else {
        existing.count += 1;
        existing.reacted = true;
      }
    } else {
      msg.reactions.push({ emoji, count: 1, reacted: true });
    }
    renderMessages({ scrollToBottom: false });
    if (state.drawerMode === 'thread') renderDrawer();
  }

  function sendMessage() {
    const raw = el.composerInput.value.trim();
    if (!raw && !state.pendingAttachment) return;

    const channelId = state.activeChannelId;
    MESSAGES[channelId] = MESSAGES[channelId] || [];
    const newMsg = {
      id: 'm-' + Date.now(),
      author: currentAccount,
      date: '今天',
      time: nowHHMM(),
      text: raw || '分享了一个文件附件：',
      attachment: state.pendingAttachment,
      reactions: [],
      saved: false,
      replies: []
    };
    MESSAGES[channelId].push(newMsg);

    state.pendingAttachment = null;
    el.composerInput.value = '';
    autoResizeTextarea(el.composerInput);
    syncSendButton();
    renderMessages({ scrollToBottom: true });

    // Trigger peer response in selected channels
    triggerSimulatedReply(channelId, raw);
  }

  let typingTimer = null;
  function triggerSimulatedReply(channelId, userText) {
    const ch = getChannel(channelId);
    if (!ch || ch.id === 'dm-self') return;

    const responderId =
      ch.type === 'dm'
        ? ch.peerId
        : ch.id === 'core-dev'
          ? 'luna'
          : ch.id === 'frontend-ui'
            ? 'leo'
            : null;
    if (!responderId || responderId === currentAccount) return;

    const responder = getUser(responderId);
    clearTimeout(typingTimer);

    setTimeout(() => {
      if (state.activeChannelId !== channelId || state.activeView !== 'channel') return;
      el.typingBar.innerHTML = `<span class="typing-dots"><span></span><span></span><span></span></span><span><strong>${escapeHtml(responder.name)}</strong> 正在输入...</span>`;

      typingTimer = setTimeout(() => {
        el.typingBar.innerHTML = '';
        const replyText = userText.includes('```')
          ? '这段代码高亮清晰多了，我这边复制直接就能跑 ✅'
          : MOCK_REPLIES[Math.floor(Math.random() * MOCK_REPLIES.length)];
        MESSAGES[channelId].push({
          id: 'm-sim-' + Date.now(),
          author: responderId,
          date: '今天',
          time: nowHHMM(),
          text: replyText,
          reactions: [],
          saved: false,
          replies: []
        });
        if (state.activeChannelId === channelId && state.activeView === 'channel') {
          renderMessages({ scrollToBottom: true });
        } else {
          ch.unread = (ch.unread || 0) + 1;
          renderSidebar();
        }
      }, 1150);
    }, 350);
  }

  function sendThreadReply() {
    if (!state.activeThreadRef) return;
    const text = el.threadInput.value.trim();
    if (!text) return;

    const { channelId, messageId } = state.activeThreadRef;
    const parentMsg = (MESSAGES[channelId] || []).find((m) => m.id === messageId);
    if (!parentMsg) return;

    parentMsg.replies = parentMsg.replies || [];
    parentMsg.replies.push({
      id: 'r-' + Date.now(),
      author: currentAccount,
      time: nowHHMM(),
      text
    });

    el.threadInput.value = '';
    el.threadSendBtn.disabled = true;
    renderDrawer();
    renderMessages({ scrollToBottom: false });
  }

  function autoResizeTextarea(textarea) {
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, 180)}px`;
  }

  function syncSendButton() {
    el.sendBtn.disabled = el.composerInput.value.trim().length === 0 && !state.pendingAttachment;
  }

  function applyFormatting(type) {
    const ta = el.composerInput;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const selected = ta.value.slice(start, end);

    const templates = {
      bold: { before: '**', after: '**', placeholder: '加粗文本' },
      italic: { before: '*', after: '*', placeholder: '斜体文本' },
      strike: { before: '~~', after: '~~', placeholder: '删除文本' },
      code: { before: '`', after: '`', placeholder: 'code' },
      codeblock: { before: '```js\n', after: '\n```', placeholder: 'console.log("CodeTalk");' },
      quote: { before: '> ', after: '', placeholder: '引用内容' }
    };
    const tpl = templates[type];
    if (!tpl) return;

    const content = selected || tpl.placeholder;
    const insertion = `${tpl.before}${content}${tpl.after}`;
    ta.setRangeText(insertion, start, end, 'select');
    ta.focus();
    autoResizeTextarea(ta);
    syncSendButton();
  }

  /* ========================================================================
     7. Quick Switcher (Ctrl+K) & Modals
     ======================================================================== */
  function openSearchModal() {
    el.searchModal.classList.add('open');
    el.quickSearchInput.value = '';
    renderSearchResults('');
    setTimeout(() => el.quickSearchInput.focus(), 20);
  }

  function renderSearchResults(query) {
    const q = query.trim().toLowerCase();
    const matchedChannels = CHANNELS.filter(
      (c) => c.name.toLowerCase().includes(q) || c.topic.toLowerCase().includes(q)
    );

    const matchedMsgs = [];
    if (q.length > 0) {
      Object.entries(MESSAGES).forEach(([channelId, list]) => {
        list.forEach((msg) => {
          if (msg.text.toLowerCase().includes(q) || msg.author.toLowerCase().includes(q)) {
            matchedMsgs.push({ channelId, msg });
          }
        });
      });
    }

    let html = '';
    if (matchedChannels.length) {
      html += `<div class="quick-result-group">频道与私信</div>`;
      html += matchedChannels
        .map(
          (ch) => `
          <button class="quick-result-item" type="button" data-search-channel="${ch.id}">
            <span>${ch.type === 'dm' ? '@' : ch.isPrivate ? '🔒 ' : '# '}${escapeHtml(ch.name)}</span>
            <span class="quick-result-sub">${escapeHtml(ch.topic)}</span>
          </button>
        `
        )
        .join('');
    }

    if (matchedMsgs.length) {
      html += `<div class="quick-result-group">匹配消息 (${matchedMsgs.length})</div>`;
      html += matchedMsgs
        .slice(0, 8)
        .map(({ channelId, msg }) => {
          const ch = getChannel(channelId);
          return `
            <button class="quick-result-item" type="button" data-search-channel="${channelId}" data-search-msg="${msg.id}">
              <span><strong>${escapeHtml(msg.author)}</strong> · ${ch ? (ch.type === 'dm' ? '@' : '#') + escapeHtml(ch.name) : ''}</span>
              <span class="quick-result-sub">${escapeHtml(msg.text.replace(/\n/g, ' '))}</span>
            </button>
          `;
        })
        .join('');
    }

    if (!html) {
      html = `<div style="padding: 20px; text-align: center; color: var(--text-muted); font-size: 13.5px;">未找到与 “${escapeHtml(query)}” 匹配的内容</div>`;
    }

    el.quickSearchResults.innerHTML = html;
  }

  function closeAllModals() {
    el.searchModal.classList.remove('open');
    el.createChannelModal.classList.remove('open');
    el.userPopover.classList.remove('open');
    el.emojiPopover.classList.remove('open');
  }

  /* ========================================================================
     8. Event Bindings
     ======================================================================== */
  function bindEvents() {
    // Emoji Grid Init
    el.emojiGrid.innerHTML = QUICK_EMOJIS.map(
      (emoji) => `<button class="emoji-cell" type="button" data-insert-emoji="${emoji}">${emoji}</button>`
    ).join('');

    // Sidebar Channels & DMs Click
    document.getElementById('sidebar').addEventListener('click', (e) => {
      const chBtn = e.target.closest('[data-channel-id]');
      if (chBtn) {
        selectChannel(chBtn.dataset.channelId);
        return;
      }

      const specialBtn = e.target.closest('[data-special-view]');
      if (specialBtn) {
        state.activeView = specialBtn.dataset.specialView;
        el.sidebar.classList.remove('mobile-open');
        renderAll({ scrollToBottom: false });
        return;
      }

      const collapseBtn = e.target.closest('[data-collapse]');
      if (collapseBtn) {
        document.getElementById(collapseBtn.dataset.collapse).classList.toggle('collapsed');
      }
    });

    // Left Rail Click
    document.querySelector('.nav-rail').addEventListener('click', (e) => {
      const railBtn = e.target.closest('.rail-item');
      if (!railBtn) return;
      const mode = railBtn.dataset.rail;
      if (mode === 'home') {
        const cur = getChannel(state.activeChannelId);
        selectChannel(cur && cur.type === 'channel' ? cur.id : 'core-dev');
      } else if (mode === 'dms') {
        const firstDm = CHANNELS.find((c) => c.type === 'dm' && c.unread > 0) || CHANNELS.find((c) => c.type === 'dm');
        if (firstDm) selectChannel(firstDm.id);
      } else if (mode === 'activity' || mode === 'saved') {
        state.activeView = mode;
        renderAll({ scrollToBottom: false });
      }
    });

    // History Back / Forward
    el.historyBackBtn.addEventListener('click', () => {
      if (state.historyIndex > 0) {
        state.historyIndex -= 1;
        selectChannel(state.history[state.historyIndex], { pushHistory: false });
      }
    });
    el.historyForwardBtn.addEventListener('click', () => {
      if (state.historyIndex < state.history.length - 1) {
        state.historyIndex += 1;
        selectChannel(state.history[state.historyIndex], { pushHistory: false });
      }
    });

    // Mobile Sidebar Toggle
    document.getElementById('mobile-menu-btn').addEventListener('click', () => {
      el.sidebar.classList.toggle('mobile-open');
    });

    // Channel Star Toggle
    el.channelStarBtn.addEventListener('click', () => {
      const ch = getChannel(state.activeChannelId);
      if (!ch) return;
      ch.starred = !ch.starred;
      renderHeader();
      showToast(ch.starred ? `已星标 #${ch.name}` : `已取消星标 #${ch.name}`);
    });

    // Right Drawer Details Toggle
    el.toggleDetailsBtn.addEventListener('click', () => {
      state.drawerMode = state.drawerMode === 'details' ? null : 'details';
      renderDrawer();
    });
    document.getElementById('chat-channel-title-btn').addEventListener('click', () => {
      if (state.activeView !== 'channel') return;
      state.drawerMode = 'details';
      renderDrawer();
    });
    document.getElementById('drawer-close-btn').addEventListener('click', () => {
      state.drawerMode = null;
      renderDrawer();
    });

    // Message Stream & Drawer Delegated Actions
    const handleMessageActions = (e) => {
      if (e.target.id === 'return-last-channel-btn') {
        selectChannel(state.activeChannelId, { pushHistory: false });
        return;
      }

      const copyCodeBtn = e.target.closest('[data-copy-code]');
      if (copyCodeBtn) {
        const pre = document.getElementById(copyCodeBtn.dataset.copyCode);
        if (pre && navigator.clipboard) {
          navigator.clipboard.writeText(pre.textContent).catch(() => {});
        }
        copyCodeBtn.textContent = '已复制';
        setTimeout(() => (copyCodeBtn.textContent = '复制代码'), 1400);
        return;
      }

      const actEl = e.target.closest('[data-action]');
      if (!actEl) return;
      const action = actEl.dataset.action;

      if (action === 'react') {
        toggleReaction(actEl.dataset.channelId, actEl.dataset.msgId, actEl.dataset.emoji);
      } else if (action === 'open-thread') {
        openThread(actEl.dataset.channelId, actEl.dataset.msgId);
      } else if (action === 'toggle-save') {
        const msg = (MESSAGES[actEl.dataset.channelId] || []).find((m) => m.id === actEl.dataset.msgId);
        if (msg) {
          msg.saved = !msg.saved;
          renderMessages({ scrollToBottom: false });
          showToast(msg.saved ? '已收藏到“稍后处理”' : '已取消收藏');
        }
      } else if (action === 'copy-msg') {
        const msg = (MESSAGES[actEl.dataset.channelId] || []).find((m) => m.id === actEl.dataset.msgId);
        if (msg) {
          if (navigator.clipboard) navigator.clipboard.writeText(msg.text).catch(() => {});
          showToast('已复制消息文本');
        }
      } else if (action === 'jump-channel') {
        selectChannel(actEl.dataset.channelId, { flashMsgId: actEl.dataset.msgId });
      } else if (action === 'open-dm') {
        openDmWithUser(actEl.dataset.userId);
      }
    };

    el.messageStream.addEventListener('click', handleMessageActions);
    el.drawerBody.addEventListener('click', handleMessageActions);

    // Main Composer Events
    el.composerInput.addEventListener('input', () => {
      autoResizeTextarea(el.composerInput);
      syncSendButton();
    });
    el.composerInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
      }
    });
    el.sendBtn.addEventListener('click', sendMessage);

    document.querySelectorAll('[data-fmt]').forEach((btn) => {
      btn.addEventListener('click', () => applyFormatting(btn.dataset.fmt));
    });

    document.getElementById('emoji-picker-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      el.emojiPopover.classList.toggle('open');
    });

    el.emojiGrid.addEventListener('click', (e) => {
      const cell = e.target.closest('[data-insert-emoji]');
      if (!cell) return;
      const emoji = cell.dataset.insertEmoji;
      const pos = el.composerInput.selectionStart;
      el.composerInput.setRangeText(emoji, pos, el.composerInput.selectionEnd, 'end');
      el.composerInput.focus();
      syncSendButton();
      el.emojiPopover.classList.remove('open');
    });

    document.getElementById('mention-btn').addEventListener('click', () => {
      const pos = el.composerInput.selectionStart;
      el.composerInput.setRangeText('@luna ', pos, el.composerInput.selectionEnd, 'end');
      el.composerInput.focus();
      syncSendButton();
    });

    document.getElementById('attach-btn').addEventListener('click', () => {
      state.pendingAttachment = {
        ext: 'JSON',
        name: 'config.preview.json',
        sub: '1.2 KB · JSON 配置文件'
      };
      syncSendButton();
      showToast('已挂载附件 config.preview.json，点击发送即可发出');
    });

    // Thread Composer
    el.threadInput.addEventListener('input', () => {
      el.threadSendBtn.disabled = el.threadInput.value.trim().length === 0;
    });
    el.threadInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendThreadReply();
      }
    });
    el.threadSendBtn.addEventListener('click', sendThreadReply);

    // Search Modal Triggers
    document.getElementById('global-search-trigger').addEventListener('click', openSearchModal);
    document.getElementById('header-search-btn').addEventListener('click', openSearchModal);
    document.getElementById('recent-history-btn').addEventListener('click', openSearchModal);
    document.getElementById('add-dm-btn').addEventListener('click', openSearchModal);
    document.getElementById('compose-new-btn').addEventListener('click', openSearchModal);

    el.quickSearchInput.addEventListener('input', () => renderSearchResults(el.quickSearchInput.value));
    el.quickSearchResults.addEventListener('click', (e) => {
      const item = e.target.closest('[data-search-channel]');
      if (!item) return;
      const chId = item.dataset.searchChannel;
      const msgId = item.dataset.searchMsg || null;
      closeAllModals();
      selectChannel(chId, { flashMsgId: msgId });
    });

    // Create Channel Modal
    const openCreateChannel = () => {
      el.createChannelModal.classList.add('open');
      setTimeout(() => document.getElementById('new-channel-name').focus(), 20);
    };
    document.getElementById('add-channel-btn').addEventListener('click', openCreateChannel);
    document.getElementById('rail-create-btn').addEventListener('click', openCreateChannel);

    el.createChannelForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameInput = document.getElementById('new-channel-name');
      const topicInput = document.getElementById('new-channel-topic');
      const isPrivate = el.createChannelForm.querySelector('input[name="channel-visibility"]:checked').value === 'private';

      const slug = nameInput.value
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9\u4e00-\u9fa5_-]+/g, '-')
        .replace(/^-+|-+$/g, '');

      if (!slug) {
        showToast('请输入有效的频道名称');
        return;
      }

      if (CHANNELS.some((c) => c.id === slug)) {
        showToast(`频道 #${slug} 已存在`);
        return;
      }

      const newChannel = {
        id: slug,
        type: 'channel',
        isPrivate,
        name: slug,
        topic: topicInput.value.trim() || `由 @${currentAccount} 创建的${isPrivate ? '私密' : '公开'}频道`,
        starred: false,
        unread: 0,
        members: [currentAccount, 'leo', 'luna']
      };
      CHANNELS.splice(CHANNELS.findIndex((c) => c.type === 'dm'), 0, newChannel);
      MESSAGES[slug] = [
        {
          id: 'm-init-' + Date.now(),
          author: 'bot',
          date: '今天',
          time: nowHHMM(),
          text: `频道 **#${slug}** 已创建。开始你的第一条技术讨论吧！`,
          reactions: [{ emoji: '🎉', count: 1, reacted: true }],
          saved: false,
          replies: []
        }
      ];

      el.createChannelForm.reset();
      closeAllModals();
      selectChannel(slug);
      showToast(`已创建频道 #${slug}`);
    });

    // User Popover Menu
    document.getElementById('user-menu-trigger').addEventListener('click', (e) => {
      e.stopPropagation();
      el.userPopover.classList.toggle('open');
    });

    el.userPopover.addEventListener('click', (e) => {
      const statusBtn = e.target.closest('[data-set-status]');
      if (statusBtn) {
        state.userStatus = statusBtn.dataset.setStatus;
        syncUserIdentityUI();
        el.userPopover.classList.remove('open');
        showToast('已更新当前在线状态');
      }
    });

    document.getElementById('logout-btn').addEventListener('click', () => {
      if (window.CodeTalkAuth) window.CodeTalkAuth.clearSession();
      window.location.href = './login.html';
    });

    // Modal backdrop & close buttons
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', closeAllModals);
    });
    [el.searchModal, el.createChannelModal].forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeAllModals();
      });
    });

    // Global click & keyboard shortcuts
    document.addEventListener('click', (e) => {
      if (!e.target.closest('#user-popover') && !e.target.closest('#user-menu-trigger')) {
        el.userPopover.classList.remove('open');
      }
      if (!e.target.closest('#emoji-popover') && !e.target.closest('#emoji-picker-btn')) {
        el.emojiPopover.classList.remove('open');
      }
    });

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (el.searchModal.classList.contains('open')) {
          closeAllModals();
        } else {
          openSearchModal();
        }
      } else if (e.key === 'Escape') {
        closeAllModals();
      }
    });
  }

  bindEvents();
  renderAll({ scrollToBottom: true });
})();
