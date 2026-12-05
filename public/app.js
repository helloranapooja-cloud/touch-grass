(() => {
  const STORAGE_KEY = "touch_grass_app_v3";
  const PREV_STORAGE_KEY = "touch_grass_bento_v2";
  const THEME_KEY = "touch_grass_theme";
  const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  // DOM: Top Bar & Invite
  const themeColorMeta = document.getElementById("theme-color-meta");
  const themeToggleBtn = document.getElementById("theme-toggle-btn");
  const themeIcon = document.getElementById("theme-icon");
  const notifToggleBtn = document.getElementById("notif-toggle-btn");
  const notifIcon = document.getElementById("notif-icon");
  const syncStatusPill = document.getElementById("sync-status-pill");
  const syncStatusText = document.getElementById("sync-status-text");
  const inviteBanner = document.getElementById("invite-banner");
  const inviteTitle = document.getElementById("invite-title");
  const inviteDesc = document.getElementById("invite-desc");
  const inviteAcceptBtn = document.getElementById("invite-accept-btn");
  const inviteDismissBtn = document.getElementById("invite-dismiss-btn");

  // DOM: Gamified Bento Dashboard & Compact Mobile Bar
  const compactBentoBar = document.getElementById("compact-bento-bar");
  const compactStreakEl = document.getElementById("compact-streak");
  const compactWeeklyEl = document.getElementById("compact-weekly");
  const compactXpEl = document.getElementById("compact-xp");
  const compactChevronEl = document.getElementById("compact-chevron");
  const bentoDashboard = document.getElementById("bento-dashboard");
  const weekLabel = document.getElementById("week-label");
  const streakCountEl = document.getElementById("streak-count");
  const streakCaptionEl = document.getElementById("streak-caption");
  const dailyGoalPill = document.getElementById("daily-goal-pill");
  const levelBadgeEl = document.getElementById("level-badge");
  const xpBadgeEl = document.getElementById("xp-badge");
  const xpMiniFill = document.getElementById("xp-mini-fill");
  const weeklyDoneCountEl = document.getElementById("weekly-done-count");
  const weeklyGoalDenomEl = document.getElementById("weekly-goal-denom");
  const trackerMessage = document.getElementById("tracker-message");
  const progressBarWrap = document.getElementById("progress-bar-wrap");
  const progressFill = document.getElementById("progress-fill");
  const progressGoalText = document.getElementById("progress-goal-text");
  const goalValueEl = document.getElementById("goal-value");
  const goalDecBtn = document.getElementById("goal-dec");
  const goalIncBtn = document.getElementById("goal-inc");
  const checkinRingsEl = document.getElementById("checkin-rings");
  const badgesStripEl = document.getElementById("badges-strip");

  // DOM: Discover Form & Results
  const form = document.getElementById("activity-form");
  const timeContainer = document.getElementById("time-options");
  const regionContainer = document.getElementById("region-options");
  const interestContainer = document.getElementById("interest-options");
  const vibeContainer = document.getElementById("vibe-options");
  const companyContainer = document.getElementById("company-options");
  const settingContainer = document.getElementById("setting-options");
  const budgetInput = document.getElementById("budget-input");
  const quickBudgetBtns = document.querySelectorAll(".quick-budget-chips [data-budget]");
  const errorBox = document.getElementById("form-error");
  const submitBtn = document.getElementById("submit-btn");
  const submitLabel = submitBtn.querySelector(".btn-label");
  const loadingCard = document.getElementById("loading-card");
  const resultsSection = document.getElementById("results-section");
  const offlineFallbackBanner = document.getElementById("offline-fallback-banner");
  const offlineFallbackReason = document.getElementById("offline-fallback-reason");
  const retryAiBtn = document.getElementById("retry-ai-btn");
  const resultsKicker = document.getElementById("results-kicker");
  const resultsMetaTag = document.getElementById("results-meta-tag");
  const activitiesList = document.getElementById("activities-list");

  // DOM: Social Tab
  const challengeForm = document.getElementById("challenge-form");
  const challengeSenderInput = document.getElementById("challenge-sender");
  const challengeFriendInput = document.getElementById("challenge-friend");
  const challengeActivityInput = document.getElementById("challenge-activity");
  const challengeWindowContainer = document.getElementById("challenge-window-options");
  const challengeListEl = document.getElementById("challenge-list");
  const emptyChallengesState = document.getElementById("empty-challenges-state");
  const squadListEl = document.getElementById("squad-list");
  const emptySquadNote = document.getElementById("empty-squad-note");
  const shareWeeklyBtn = document.getElementById("share-weekly-btn");

  // DOM: Progress, Notifications & Sync Tab
  const trackerList = document.getElementById("tracker-list");
  const emptyLogState = document.getElementById("empty-log-state");
  const logFilterContainer = document.getElementById("log-filter-pills");
  const quickLogForm = document.getElementById("quick-log-form");
  const quickLogInput = document.getElementById("quick-log-input");
  const dailyDecBtn = document.getElementById("daily-dec");
  const dailyIncBtn = document.getElementById("daily-inc");
  const dailyGoalValueEl = document.getElementById("daily-goal-value");
  const notifStatusCopy = document.getElementById("notif-status-copy");
  const enableNotifBtn = document.getElementById("enable-notif-btn");
  const testNotifBtn = document.getElementById("test-notif-btn");
  const syncCodeDisplay = document.getElementById("sync-code-display");
  const syncBadgeDetail = document.getElementById("sync-badge-detail");
  const copySyncBtn = document.getElementById("copy-sync-btn");
  const syncNowBtn = document.getElementById("sync-now-btn");
  const syncJoinForm = document.getElementById("sync-join-form");
  const syncJoinInput = document.getElementById("sync-join-input");

  // DOM: Tabs, Modal & Toast
  const tabViews = {
    discover: document.getElementById("view-discover"),
    social: document.getElementById("view-social"),
    progress: document.getElementById("view-progress"),
  };
  const navPills = document.querySelectorAll(".nav-pill[data-tab]");
  const navSocialBadge = document.getElementById("nav-social-badge");
  const navProgressBadge = document.getElementById("nav-progress-badge");
  const shareModal = document.getElementById("share-modal");
  const closeShareModalBtn = document.getElementById("close-share-modal");
  const highlightTitleEl = document.getElementById("highlight-title");
  const highlightSubEl = document.getElementById("highlight-sub");
  const highlightStreakEl = document.getElementById("highlight-streak");
  const highlightWeekEl = document.getElementById("highlight-week");
  const highlightXpEl = document.getElementById("highlight-xp");
  const nativeShareBtn = document.getElementById("native-share-btn");
  const copyHighlightBtn = document.getElementById("copy-highlight-btn");
  const downloadHighlightBtn = document.getElementById("download-highlight-btn");
  const appToast = document.getElementById("app-toast");

  let currentSuggestions = [];
  let activeTab = "discover";
  let bentoExpandedOnMobile = false;
  let activeLogFilter = "all";
  let editingDuelId = null;
  let pendingInvite = null;
  let activeHighlight = null;
  let toastTimer = null;
  let swRegistration = null;
  let syncInFlight = false;

  // Curated Singapore Offline Backup Library (used when offline or Gemini times out)
  const OFFLINE_SG_DECK = [
    {
      title: "Singapore Botanic Gardens Eco-Lake Loop",
      region: "Central",
      maxCost: 0,
      indoor: false,
      interests: ["Nature", "Fitness", "Mindfulness", "Photography"],
      description:
        "Leave your phone on silent and stroll past the swan lake, rainforest boardwalk, and shaded heritage trees around Tanglin Gate. Completely free and restorative at any hour.",
    },
    {
      title: "library@orchard Quiet Reading Hour",
      region: "Central",
      maxCost: 0,
      indoor: true,
      interests: ["Learning", "Art", "Mindfulness"],
      description:
        "Pick a design magazine or book from the curved white bookshelves at Orchard Gateway and sink into a reading cocoon for an hour of rain-safe calm. Free entry.",
    },
    {
      title: "Tiong Bahru Heritage Walk & Bakery Coffee",
      region: "Central",
      maxCost: 12,
      indoor: false,
      interests: ["Food", "Photography", "Art", "Social"],
      description:
        "Wander the curved 1930s Art Deco flats along Seng Poh Road, browse BooksActually's neighbourhood murals, and stop at Tiong Bahru Market for chwee kueh and kopi under $10 SGD.",
    },
    {
      title: "East Coast Park Sea Breeze Stroll",
      region: "East",
      maxCost: 5,
      indoor: false,
      interests: ["Nature", "Fitness", "Mindfulness", "Social"],
      description:
        "Walk the breezy coastal path between Area C and Bedok Jetty while watching ships drift across the strait. Free to explore, or grab a $4 fresh coconut along the way.",
    },
    {
      title: "Old Airport Road Hawker Comfort Break",
      region: "East",
      maxCost: 10,
      indoor: true,
      interests: ["Food", "Social"],
      description:
        "Unplug over a warm bowl of Lao Ban soya beancurd, lor mee, or char kway teow at one of Singapore's most beloved sheltered hawker centres for well under $10 SGD.",
    },
    {
      title: "Joo Chiat Peranakan Shophouse Photo Walk",
      region: "East",
      maxCost: 8,
      indoor: false,
      interests: ["Photography", "Art", "Food"],
      description:
        "Admire the pastel heritage tiles along Koon Seng Road and pick up freshly made ondeh-ondeh or kopi from a traditional Joo Chiat bakery.",
    },
    {
      title: "Lower Seletar Reservoir Sunset Boardwalk",
      region: "North",
      maxCost: 0,
      indoor: false,
      interests: ["Nature", "Mindfulness", "Photography", "Fitness"],
      description:
        "Walk out onto the peaceful timber fishing jetty at Lower Seletar Reservoir Park and breathe in the open water views away from city noise. Completely free.",
    },
    {
      title: "Woodlands Regional Library Slow Afternoon",
      region: "North",
      maxCost: 0,
      indoor: true,
      interests: ["Learning", "Mindfulness", "Art"],
      description:
        "Tuck into a quiet sunlit desk at Woodlands Regional Library with a physical novel or sketchbook — cool, sheltered, and zero cost.",
    },
    {
      title: "Chong Pang Market & Heartland Breakfast",
      region: "North",
      maxCost: 10,
      indoor: true,
      interests: ["Food", "Social"],
      description:
        "Enjoy a classic Yishun heartland meal of nasi lemak or bak chor mee and iced teh ping under shelter for around $6–$9 SGD.",
    },
    {
      title: "Southern Ridges & Henderson Waves Walk",
      region: "South",
      maxCost: 0,
      indoor: false,
      interests: ["Nature", "Fitness", "Photography", "Mindfulness"],
      description:
        "Cross Singapore's highest pedestrian bridge above the treetops connecting Mount Faber and Telok Blangah Hill for sweeping harbour views at zero cost.",
    },
    {
      title: "Gillman Barracks Quiet Gallery Hop",
      region: "South",
      maxCost: 0,
      indoor: true,
      interests: ["Art", "Photography", "Mindfulness", "Social"],
      description:
        "Stroll between leafy colonial barracks hosting free contemporary art exhibitions — unhurried, sheltered, and refreshingly quiet.",
    },
    {
      title: "Labrador Nature Reserve Coastal Trail",
      region: "South",
      maxCost: 0,
      indoor: false,
      interests: ["Nature", "Learning", "Fitness"],
      description:
        "Follow the shaded seaside boardwalk past WWII heritage relics and mangrove views right next to Labrador Park MRT. Completely free.",
    },
    {
      title: "Jurong Lake Gardens Grasslands & Boardwalk",
      region: "West",
      maxCost: 0,
      indoor: false,
      interests: ["Nature", "Photography", "Fitness", "Mindfulness"],
      description:
        "Wander the breezy lakeside boardwalks, Rasau Walk wetlands, and iconic lone tree meadow in Singapore's western heartland gardens for free.",
    },
    {
      title: "Lee Kong Chian Natural History Museum Visit",
      region: "West",
      maxCost: 18,
      indoor: true,
      interests: ["Learning", "Art", "Photography"],
      description:
        "Step into NUS's dramatic indoor gallery featuring three real sauropod dinosaur skeletons and rich Southeast Asian biodiversity exhibits (~$16 SGD resident entry).",
    },
    {
      title: "Clementi 448 Market Heartland Reset",
      region: "West",
      maxCost: 10,
      indoor: true,
      interests: ["Food", "Social"],
      description:
        "Sit down phone-free at Clementi 448 Market & Food Centre for handmade fishball noodles, peanut min jiang kueh, and local kopi for under $8 SGD.",
    },
  ];

  function pickOfflineFallbackActivities({ region, budget, interests, setting, freeTime }) {
    const wantsIndoor = setting.toLowerCase().includes("indoor");
    const wantsOutdoor = setting.toLowerCase().includes("outdoor") && !setting.toLowerCase().includes("either");

    const scored = OFFLINE_SG_DECK.map((item) => {
      let score = 0;
      if (region === "Anywhere" || item.region === region) score += 5;
      if (item.maxCost <= budget) score += 4;
      const matched = item.interests.filter((tag) => interests.includes(tag));
      score += matched.length * 3;
      if (wantsIndoor && item.indoor) score += 3;
      if (wantsOutdoor && !item.indoor) score += 3;
      return { item, score, matched };
    }).sort((a, b) => b.score - a.score);

    return scored.slice(0, 3).map(({ item, matched }) => ({
      title: item.title,
      description: item.description,
      whyItSuitsYou: `Curated ${item.region} Singapore offline pick within S$${budget} (${
        matched.length ? matched.join(" & ") : "screen-free reset"
      }) for your ${freeTime} break.`,
    }));
  }

  // --- Utilities ---
  function showToast(message) {
    appToast.textContent = message;
    appToast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      appToast.hidden = true;
    }, 3200);
  }

  function generateSyncId() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const bytes = new Uint8Array(10);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    }
    let out = "TG";
    for (let i = 0; i < bytes.length; i++) {
      out += chars[bytes[i] % chars.length];
    }
    return out;
  }

  function toDateStr(date) {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  }

  function getTodayStr() {
    return toDateStr(new Date());
  }

  function getCurrentWeekInfo() {
    const now = new Date();
    const day = now.getDay();
    const diffToMonday = day === 0 ? -6 : 1 - day;
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMonday);
    const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);

    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
      days.push({
        label: DAY_NAMES[i],
        dateStr: toDateStr(d),
        isToday: toDateStr(d) === getTodayStr(),
      });
    }

    const fmt = new Intl.DateTimeFormat("en-SG", { day: "numeric", month: "short" });
    return {
      weekId: toDateStr(monday),
      rangeLabel: `Weekly Goal · ${fmt.format(monday)} – ${fmt.format(sunday)}`,
      days,
    };
  }

  function makeActivityKey(title) {
    return title.trim().toLowerCase().replace(/\s+/g, " ");
  }

  function encodeBase64Url(obj) {
    const json = JSON.stringify(obj);
    const bytes = new TextEncoder().encode(json);
    let binary = "";
    bytes.forEach((b) => {
      binary += String.fromCharCode(b);
    });
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function decodeBase64Url(str) {
    const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  }

  // --- Persistent State & Migration ---
  function defaultState() {
    return {
      syncId: generateSyncId(),
      displayName: "You",
      weeklyGoal: 3,
      dailyGoal: 1,
      notificationsEnabled: false,
      lastGoalNotifiedDate: null,
      usedDarkMode: false,
      items: [],
      challenges: [],
      updatedAt: Date.now(),
      pendingSync: false,
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          return {
            ...defaultState(),
            ...parsed,
            weeklyGoal: Math.min(14, Math.max(1, Number(parsed.weeklyGoal) || 3)),
            dailyGoal: Math.min(5, Math.max(1, Number(parsed.dailyGoal) || 1)),
            items: Array.isArray(parsed.items) ? parsed.items : [],
            challenges: Array.isArray(parsed.challenges) ? parsed.challenges : [],
          };
        }
      }
      // Seamless migration from v2 Bento state
      const prevRaw = localStorage.getItem(PREV_STORAGE_KEY);
      if (prevRaw) {
        const prev = JSON.parse(prevRaw);
        const migrated = {
          ...defaultState(),
          weeklyGoal: Math.min(14, Math.max(1, Number(prev.weeklyGoal) || 3)),
          items: Array.isArray(prev.items) ? prev.items : [],
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
        return migrated;
      }
    } catch {
      // Fall back safely
    }
    const fresh = defaultState();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore quota issues
    }
    return fresh;
  }

  function saveState(state, triggerSync = true) {
    state.updatedAt = Date.now();
    if (triggerSync) {
      state.pendingSync = true;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota issues
    }
    if (triggerSync) {
      pushSyncState();
    }
  }

  // --- Offline Data Synchronization ---
  function setSyncPill(mode, text) {
    syncStatusPill.classList.remove("offline", "syncing");
    if (mode === "offline") syncStatusPill.classList.add("offline");
    if (mode === "syncing") syncStatusPill.classList.add("syncing");
    syncStatusText.textContent = text;
    syncBadgeDetail.textContent =
      mode === "offline" ? "Offline · Queued" : mode === "syncing" ? "Syncing…" : "Auto-Sync On";
  }

  function mergeStates(local, remote) {
    if (!remote || typeof remote !== "object") return local;

    const itemMap = new Map();
    const allItems = [...(remote.items || []), ...(local.items || [])];
    allItems.forEach((item) => {
      const id = `${item.weekId}::${item.key}`;
      const existing = itemMap.get(id);
      if (!existing) {
        itemMap.set(id, item);
      } else {
        // Prefer completed state or newer timestamp
        const pick =
          (item.completed && !existing.completed) || (item.addedAt || 0) > (existing.addedAt || 0)
            ? item
            : existing;
        itemMap.set(id, pick);
      }
    });

    const chMap = new Map();
    const allChallenges = [...(remote.challenges || []), ...(local.challenges || [])];
    allChallenges.forEach((ch) => {
      const existing = chMap.get(ch.id);
      if (!existing || (ch.completed && !existing.completed)) {
        chMap.set(ch.id, ch);
      }
    });

    const remoteNewer = (remote.updatedAt || 0) > (local.updatedAt || 0);
    return {
      ...local,
      displayName: local.displayName !== "You" ? local.displayName : remote.displayName || "You",
      weeklyGoal: remoteNewer ? remote.weeklyGoal || local.weeklyGoal : local.weeklyGoal,
      dailyGoal: remoteNewer ? remote.dailyGoal || local.dailyGoal : local.dailyGoal,
      usedDarkMode: Boolean(local.usedDarkMode || remote.usedDarkMode),
      items: Array.from(itemMap.values()).sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0)),
      challenges: Array.from(chMap.values()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)),
      updatedAt: Math.max(local.updatedAt || 0, remote.updatedAt || 0),
      pendingSync: false,
    };
  }

  async function pushSyncState() {
    if (!navigator.onLine) {
      setSyncPill("offline", "Offline · Saved");
      return false;
    }
    if (syncInFlight) return false;
    syncInFlight = true;
    setSyncPill("syncing", "Syncing…");

    const state = loadState();
    try {
      const res = await fetch(`/api/sync/${encodeURIComponent(state.syncId)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ state }),
      });
      if (!res.ok) throw new Error("Sync failed");
      const fresh = loadState();
      fresh.pendingSync = false;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      setSyncPill("online", "Synced");
      return true;
    } catch {
      setSyncPill("offline", "Saved locally");
      return false;
    } finally {
      syncInFlight = false;
    }
  }

  async function pullAndMergeSync(customSyncId = null) {
    const local = loadState();
    const targetId = (customSyncId || local.syncId).trim().toUpperCase();
    if (!navigator.onLine) {
      setSyncPill("offline", "Offline · Saved");
      return false;
    }
    setSyncPill("syncing", "Syncing…");

    try {
      const res = await fetch(`/api/sync/${encodeURIComponent(targetId)}`);
      if (!res.ok) throw new Error("Sync fetch error");
      const data = await res.json();
      if (data.found && data.state) {
        const merged = mergeStates({ ...local, syncId: targetId }, data.state);
        merged.syncId = targetId;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        renderAll();
        if (customSyncId) {
          showToast(`Session restored from ${targetId}`);
        }
        await pushSyncState();
        return true;
      } else if (customSyncId) {
        showToast("No saved session found for that code");
        setSyncPill("online", "Synced");
        return false;
      } else {
        await pushSyncState();
        return true;
      }
    } catch {
      setSyncPill("offline", "Saved locally");
      return false;
    }
  }

  // --- Dark Mode ---
  function applyTheme(theme, fromUser = false) {
    const isDark = theme === "dark";
    document.documentElement.dataset.theme = isDark ? "dark" : "light";
    themeIcon.textContent = isDark ? "☀️" : "🌙";
    themeColorMeta.setAttribute("content", isDark ? "#0B0C10" : "#F8F9FA");
    try {
      localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
    } catch {
      // Ignore
    }
    if (isDark && fromUser) {
      const state = loadState();
      if (!state.usedDarkMode) {
        state.usedDarkMode = true;
        saveState(state);
        renderAll();
      }
      showToast("Evening dark mode enabled 🌙");
    } else if (!isDark && fromUser) {
      showToast("Crisp light mode enabled ☀️");
    }
  }

  function initTheme() {
    let saved = null;
    try {
      saved = localStorage.getItem(THEME_KEY);
    } catch {
      // Ignore
    }
    if (!saved) {
      saved = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
    }
    applyTheme(saved, false);
  }

  themeToggleBtn.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next, true);
  });

  // --- Push Notifications for Daily Goals ---
  function updateNotificationUI() {
    const state = loadState();
    const supported = "Notification" in window;
    const granted = supported && Notification.permission === "granted";
    const enabled = Boolean(state.notificationsEnabled && granted);

    notifToggleBtn.classList.toggle("active", enabled);
    notifIcon.textContent = enabled ? "🔔" : "🔕";
    dailyGoalValueEl.textContent = String(state.dailyGoal);

    if (!supported) {
      notifStatusCopy.textContent =
        "Browser notifications aren't supported here — you'll still receive calm in-app daily goal alerts.";
      enableNotifBtn.textContent = "In-App Alerts Active";
    } else if (enabled) {
      notifStatusCopy.textContent = `Push notifications are ON. We'll celebrate whenever you complete ${state.dailyGoal} offline ${
        state.dailyGoal === 1 ? "activity" : "activities"
      } in a day.`;
      enableNotifBtn.textContent = "✓ Push Alerts Enabled";
      enableNotifBtn.classList.add("checked");
    } else if (Notification.permission === "denied") {
      notifStatusCopy.textContent =
        "Browser notifications are blocked in site settings — in-app celebration alerts are still active.";
      enableNotifBtn.textContent = "Notifications Blocked";
      enableNotifBtn.classList.remove("checked");
    } else {
      notifStatusCopy.textContent = `Turn on push notifications to get reminded when you hit your daily goal (${state.dailyGoal}/day).`;
      enableNotifBtn.textContent = "Enable Push Notifications";
      enableNotifBtn.classList.remove("checked");
    }
  }

  async function firePushNotification(title, body) {
    showToast(`${title} ${body}`);
    if (!("Notification" in window) || Notification.permission !== "granted") return;

    try {
      if (swRegistration && swRegistration.showNotification) {
        await swRegistration.showNotification(title, {
          body,
          tag: "touch-grass-daily-goal",
          renotify: true,
        });
      } else {
        new Notification(title, { body });
      }
    } catch {
      // Fallback toast already shown
    }
  }

  async function togglePushNotifications() {
    const state = loadState();
    if (!("Notification" in window)) {
      showToast("In-app daily goal reminders are active!");
      return;
    }

    if (state.notificationsEnabled && Notification.permission === "granted") {
      state.notificationsEnabled = false;
      saveState(state);
      updateNotificationUI();
      showToast("Push notifications paused");
      return;
    }

    const perm =
      Notification.permission === "granted"
        ? "granted"
        : await Notification.requestPermission();

    if (perm === "granted") {
      state.notificationsEnabled = true;
      saveState(state);
      updateNotificationUI();
      firePushNotification(
        "Touch Grass Reminders On 🌿",
        `We'll cheer you on each day you hit ${state.dailyGoal} offline break${state.dailyGoal > 1 ? "s" : ""}!`
      );
    } else {
      state.notificationsEnabled = false;
      saveState(state);
      updateNotificationUI();
      showToast("Permission declined — in-app goal alerts will still appear.");
    }
  }

  function checkDailyGoalNotification() {
    const state = loadState();
    const todayStr = getTodayStr();
    const todayDone = state.items.filter((i) => i.completed && i.completedDate === todayStr).length;

    if (todayDone >= state.dailyGoal && state.lastGoalNotifiedDate !== todayStr) {
      state.lastGoalNotifiedDate = todayStr;
      saveState(state, true);
      const { streak } = computeDayStreak(state.items);
      firePushNotification(
        "Daily Goal Reached! 🌿",
        `You finished ${todayDone}/${state.dailyGoal} offline breaks today. Streak: ${streak} day${streak === 1 ? "" : "s"}!`
      );
    }
  }

  // --- Gamification Engine (Streaks, XP, Levels, Badges) ---
  function computeDayStreak(items) {
    const completedDates = new Set(
      items.filter((item) => item.completed && item.completedDate).map((item) => item.completedDate)
    );
    if (completedDates.size === 0) return { streak: 0, activeToday: false };

    const today = new Date();
    const todayStr = toDateStr(today);
    const activeToday = completedDates.has(todayStr);

    const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    if (!activeToday) {
      cursor.setDate(cursor.getDate() - 1);
      if (!completedDates.has(toDateStr(cursor))) {
        return { streak: 0, activeToday: false };
      }
    }

    let streak = 0;
    while (completedDates.has(toDateStr(cursor))) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return { streak, activeToday };
  }

  function computeGamification(state) {
    const completedItems = state.items.filter((i) => i.completed);
    const completedChallenges = state.challenges.filter((c) => c.completed);
    const xp =
      completedItems.length * 50 +
      state.challenges.length * 25 +
      completedChallenges.length * 50;

    const levels = [
      { level: 1, name: "Explorer", min: 0, next: 100 },
      { level: 2, name: "Park Wanderer", min: 100, next: 250 },
      { level: 3, name: "Kopi Regular", min: 250, next: 450 },
      { level: 4, name: "Island Legend", min: 450, next: 700 },
    ];
    const current = [...levels].reverse().find((l) => xp >= l.min) || levels[0];
    const progressPct = Math.min(
      100,
      Math.round(((xp - current.min) / Math.max(1, current.next - current.min)) * 100)
    );

    const { streak } = computeDayStreak(state.items);
    const { weekId } = getCurrentWeekInfo();
    const weekDone = state.items.filter((i) => i.weekId === weekId && i.completed).length;

    const badges = [
      { id: "first", label: "🌱 First Grass", unlocked: completedItems.length >= 1 },
      { id: "streak3", label: "🔥 3-Day Streak", unlocked: streak >= 3 },
      { id: "social", label: "⚡ Challenger", unlocked: state.challenges.length >= 1 },
      { id: "goal", label: "🏆 Goal Crusher", unlocked: weekDone >= state.weeklyGoal },
      { id: "night", label: "🌙 Night Owl", unlocked: Boolean(state.usedDarkMode) },
    ];

    return { xp, current, progressPct, streak, weekDone, badges };
  }

  // --- Data Mutations ---
  function upsertTrackerItem(title, completed) {
    const state = loadState();
    const { weekId } = getCurrentWeekInfo();
    const key = makeActivityKey(title);
    const existing = state.items.find((item) => item.key === key && item.weekId === weekId);

    if (existing) {
      existing.completed = completed;
      existing.completedDate = completed ? existing.completedDate || getTodayStr() : null;
    } else {
      state.items.unshift({
        key,
        title: title.trim(),
        completed,
        completedDate: completed ? getTodayStr() : null,
        weekId,
        addedAt: Date.now(),
      });
    }

    saveState(state);
    renderAll();
    if (completed) {
      checkDailyGoalNotification();
    }
  }

  function toggleTrackerItem(key) {
    const state = loadState();
    const { weekId } = getCurrentWeekInfo();
    const target = state.items.find((item) => item.key === key && item.weekId === weekId);
    if (!target) return;
    target.completed = !target.completed;
    target.completedDate = target.completed ? getTodayStr() : null;
    saveState(state);
    renderAll();
    if (target.completed) {
      checkDailyGoalNotification();
    }
  }

  function removeTrackerItem(key) {
    const state = loadState();
    const { weekId } = getCurrentWeekInfo();
    state.items = state.items.filter((item) => !(item.key === key && item.weekId === weekId));
    saveState(state);
    renderAll();
  }

  function adjustGoal(delta) {
    const state = loadState();
    state.weeklyGoal = Math.min(14, Math.max(1, state.weeklyGoal + delta));
    saveState(state);
    renderAll();
  }

  function adjustDailyGoal(delta) {
    const state = loadState();
    state.dailyGoal = Math.min(5, Math.max(1, state.dailyGoal + delta));
    saveState(state);
    renderAll();
  }

  // --- Social Challenges & Highlight Sharing ---
  function buildChallengeShareUrl(challenge) {
    if (challenge.shortCode) {
      return `${window.location.origin}/c/${challenge.shortCode}`;
    }
    const encoded = encodeBase64Url({
      from: challenge.from,
      to: challenge.friend,
      activity: challenge.activity,
      window: challenge.window,
    });
    return `${window.location.origin}/?challenge=${encoded}`;
  }

  async function copyUrlToClipboard(url, inputEl = null, btnEl = null) {
    let copied = false;
    try {
      await navigator.clipboard.writeText(url);
      copied = true;
    } catch {
      if (inputEl) {
        inputEl.focus();
        inputEl.select();
        try {
          copied = document.execCommand("copy");
        } catch {
          copied = false;
        }
      }
    }

    if (btnEl) {
      const prev = btnEl.textContent;
      btnEl.textContent = copied ? "✓ Copied!" : "Select & Copy";
      btnEl.classList.add("copied");
      setTimeout(() => {
        btnEl.textContent = prev;
        btnEl.classList.remove("copied");
      }, 2000);
    }
    showToast(copied ? "Challenge link copied — paste it anywhere!" : "Select the link box to copy");
  }

  async function shareOrCopyText(title, text, url = "") {
    const combined = url ? `${text}\n${url}` : text;
    try {
      await navigator.clipboard.writeText(combined);
      showToast("Copied to clipboard!");
    } catch {
      showToast("Ready to share — copy from the link box");
    }
  }

  function showInviteBanner(invite) {
    pendingInvite = {
      from: String(invite.from || "A friend").slice(0, 32),
      to: String(invite.to || invite.friend || "You").slice(0, 32),
      activity: String(invite.activity).slice(0, 90),
      window: String(invite.window || "This Week").slice(0, 24),
      shortCode: invite.shortCode || null,
    };
    inviteTitle.textContent = `${pendingInvite.from} challenged you!`;
    inviteDesc.textContent = `"${pendingInvite.activity}" · Complete within ${pendingInvite.window}`;
    inviteBanner.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function checkIncomingChallengeParam() {
    // 1. Short URL path: /c/<shortCode>
    const pathMatch = window.location.pathname.match(/^\/c\/([A-Za-z0-9_-]{4,24})$/);
    if (pathMatch) {
      const code = pathMatch[1];
      try {
        const res = await fetch(`/api/challenges/${encodeURIComponent(code)}`);
        if (res.ok) {
          const data = await res.json();
          if (data.found && data.challenge) {
            showInviteBanner({ ...data.challenge, shortCode: code });
            return;
          }
        }
      } catch {
        // Fall through to query param check
      }
    }

    // 2. Fallback query param: /?challenge=<base64url>
    const params = new URLSearchParams(window.location.search);
    const raw = params.get("challenge");
    if (!raw) return;
    try {
      const decoded = decodeBase64Url(raw);
      if (!decoded || !decoded.activity) return;
      showInviteBanner(decoded);
    } catch {
      // Ignore invalid invite URLs
    }
  }

  function openShareHighlight(title, subtitle) {
    const state = loadState();
    const g = computeGamification(state);
    activeHighlight = {
      title,
      subtitle,
      streak: g.streak,
      weekDone: g.weekDone,
      xp: g.xp,
      levelName: g.current.name,
    };

    highlightTitleEl.textContent = title;
    highlightSubEl.textContent = subtitle;
    highlightStreakEl.textContent = `${g.streak}d`;
    highlightWeekEl.textContent = String(g.weekDone);
    highlightXpEl.textContent = `${g.xp} XP`;
    shareModal.hidden = false;
  }

  function downloadHighlightPng() {
    if (!activeHighlight) return;
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext("2d");

    // Obsidian-to-violet gradient card
    const grad = ctx.createLinearGradient(0, 0, 1080, 1350);
    grad.addColorStop(0, "#121316");
    grad.addColorStop(0.65, "#1E1B33");
    grad.addColorStop(1, "#322566");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1350);

    // Subtle lime glow orb
    const orb = ctx.createRadialGradient(880, 220, 20, 880, 220, 360);
    orb.addColorStop(0, "rgba(182, 240, 83, 0.25)");
    orb.addColorStop(1, "rgba(182, 240, 83, 0)");
    ctx.fillStyle = orb;
    ctx.fillRect(0, 0, 1080, 1350);

    // Kicker pill
    ctx.fillStyle = "rgba(182, 240, 83, 0.16)";
    ctx.beginPath();
    ctx.roundRect(80, 110, 460, 62, 31);
    ctx.fill();
    ctx.fillStyle = "#B6F053";
    ctx.font = "800 28px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("TOUCH GRASS · SINGAPORE", 118, 151);

    // Title (wrapped)
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 72px 'Plus Jakarta Sans', sans-serif";
    const words = activeHighlight.title.split(" ");
    let line = "";
    let y = 310;
    words.forEach((word) => {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > 900) {
        ctx.fillText(line, 80, y);
        line = word;
        y += 88;
      } else {
        line = test;
      }
    });
    if (line) ctx.fillText(line, 80, y);

    // Subtitle
    ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
    ctx.font = "600 36px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(activeHighlight.subtitle.slice(0, 56), 80, y + 90);

    // 3 Bento stat boxes
    const stats = [
      { val: `${activeHighlight.streak}d`, lbl: "DAY STREAK" },
      { val: `${activeHighlight.weekDone}`, lbl: "THIS WEEK" },
      { val: `${activeHighlight.xp} XP`, lbl: activeHighlight.levelName.toUpperCase() },
    ];
    stats.forEach((st, idx) => {
      const x = 80 + idx * 316;
      ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
      ctx.beginPath();
      ctx.roundRect(x, 920, 290, 210, 36);
      ctx.fill();
      ctx.fillStyle = "#B6F053";
      ctx.font = "800 58px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(st.val, x + 36, 1020);
      ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
      ctx.font = "700 24px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(st.lbl, x + 36, 1078);
    });

    // Footer
    ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
    ctx.font = "700 28px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("Swapped screen scrolling for real life 🌿", 80, 1250);

    const link = document.createElement("a");
    link.download = "touch-grass-highlight.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
    showToast("Highlight card PNG downloaded!");
  }

  // --- Rendering ---
  function renderAll() {
    const state = loadState();
    const { weekId, rangeLabel, days } = getCurrentWeekInfo();
    const g = computeGamification(state);
    const todayStr = getTodayStr();

    weekLabel.textContent = rangeLabel;
    syncCodeDisplay.textContent = state.syncId;
    if (state.displayName && state.displayName !== "You" && !challengeSenderInput.value) {
      challengeSenderInput.value = state.displayName;
    }

    const weekItems = state.items.filter((i) => i.weekId === weekId);
    const doneItems = weekItems.filter((i) => i.completed);
    const doneCount = doneItems.length;
    const todayDone = state.items.filter((i) => i.completed && i.completedDate === todayStr).length;
    const goal = state.weeklyGoal;
    const pct = Math.min(100, Math.round((doneCount / goal) * 100));

    // Compact Mobile Bento Bar metrics
    compactStreakEl.textContent = `🔥 ${g.streak}d`;
    compactWeeklyEl.textContent = `${doneCount} / ${goal} wk`;
    compactXpEl.textContent = `${g.xp} XP`;
    updateBentoVisibility();

    // Bento Card 1: Streak + Daily Goal
    streakCountEl.textContent = String(g.streak);
    const { activeToday } = computeDayStreak(state.items);
    streakCaptionEl.textContent =
      g.streak === 0
        ? "Complete 1 today to ignite"
        : activeToday
          ? "Active today · Locked in"
          : "Log 1 today to keep alive";

    const dailyReached = todayDone >= state.dailyGoal;
    dailyGoalPill.textContent = dailyReached
      ? `✓ Daily Goal (${todayDone}/${state.dailyGoal})`
      : `Today: ${todayDone} / ${state.dailyGoal}`;
    dailyGoalPill.classList.toggle("reached", dailyReached);

    // Bento Card 2: XP, Level & Weekly Count
    levelBadgeEl.textContent = `Lv.${g.current.level} · ${g.current.name}`;
    xpBadgeEl.textContent = `${g.xp} XP`;
    xpMiniFill.style.width = `${g.progressPct}%`;
    weeklyDoneCountEl.textContent = String(doneCount);
    weeklyGoalDenomEl.textContent = `/ ${goal}`;
    trackerMessage.textContent =
      doneCount === 0
        ? "Swap a scroll for fresh air"
        : doneCount < goal
          ? `${goal - doneCount} more to hit weekly goal`
          : "Weekly goal smashed!";

    // Bento Card 3: Weekly Progress Bar + Mon-Sun Rings + Badges
    goalValueEl.textContent = String(goal);
    progressFill.style.width = `${pct}%`;
    progressBarWrap.setAttribute("aria-valuemax", String(goal));
    progressBarWrap.setAttribute("aria-valuenow", String(Math.min(doneCount, goal)));
    progressGoalText.textContent =
      doneCount >= goal
        ? `${doneCount} offline breaks done this week ✦`
        : `${doneCount} of ${goal} offline breaks completed`;

    const countByDate = {};
    doneItems.forEach((item) => {
      if (item.completedDate) {
        countByDate[item.completedDate] = (countByDate[item.completedDate] || 0) + 1;
      }
    });

    checkinRingsEl.replaceChildren();
    days.forEach((day) => {
      const count = countByDate[day.dateStr] || 0;
      const wrap = document.createElement("div");
      wrap.className = `day-ring-item${day.isToday ? " today" : ""}`;

      const ring = document.createElement("div");
      ring.className = "day-ring";
      if (day.isToday) ring.classList.add("is-today");
      if (count >= 1) ring.classList.add("is-done");
      if (count >= 2) ring.classList.add("is-multi");
      ring.textContent = count >= 2 ? String(count) : count === 1 ? "✓" : "";

      const lbl = document.createElement("span");
      lbl.className = "day-label";
      lbl.textContent = day.label;

      wrap.append(ring, lbl);
      checkinRingsEl.appendChild(wrap);
    });

    badgesStripEl.replaceChildren();
    g.badges.forEach((badge) => {
      const chip = document.createElement("span");
      chip.className = `badge-chip${badge.unlocked ? " unlocked" : ""}`;
      chip.textContent = badge.label;
      badgesStripEl.appendChild(chip);
    });

    // Bottom Nav Badges
    navProgressBadge.textContent = String(doneCount);
    navProgressBadge.hidden = weekItems.length === 0;
    const openChallenges = state.challenges.filter((c) => !c.completed).length;
    navSocialBadge.textContent = String(openChallenges);
    navSocialBadge.hidden = openChallenges === 0;

    renderSocialTab(state, g);
    renderProgressLog(weekItems);
    syncSuggestionCards();
    updateNotificationUI();
  }

  function renderSocialTab(state, g) {
    challengeListEl.replaceChildren();
    emptyChallengesState.hidden = state.challenges.length > 0;

    state.challenges.forEach((ch) => {
      const li = document.createElement("li");
      li.className = `challenge-item${ch.completed ? " completed" : ""}`;

      const top = document.createElement("div");
      top.className = "challenge-top";

      const vs = document.createElement("span");
      vs.className = "challenge-vs";
      vs.textContent = ch.incoming ? `From ${ch.from}` : `Duel with ${ch.friend}`;

      const topRight = document.createElement("div");
      topRight.className = "challenge-top-right";

      const win = document.createElement("span");
      win.className = "challenge-window";
      win.textContent = ch.completed ? "✓ Completed (+50 XP)" : ch.window;

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "duel-icon-btn";
      editBtn.title = "Edit challenge";
      editBtn.setAttribute("aria-label", `Edit challenge ${ch.activity}`);
      editBtn.textContent = "✎";
      editBtn.addEventListener("click", () => {
        editingDuelId = editingDuelId === ch.id ? null : ch.id;
        renderAll();
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "duel-icon-btn";
      delBtn.title = "Delete challenge";
      delBtn.setAttribute("aria-label", `Delete challenge ${ch.activity}`);
      delBtn.textContent = "×";
      delBtn.addEventListener("click", () => {
        const s = loadState();
        s.challenges = s.challenges.filter((item) => item.id !== ch.id);
        if (editingDuelId === ch.id) editingDuelId = null;
        saveState(s);
        renderAll();
        showToast("Challenge removed");
      });

      topRight.append(win, editBtn, delBtn);
      top.append(vs, topRight);

      let bodyNode;
      if (editingDuelId === ch.id) {
        const editForm = document.createElement("form");
        editForm.className = "duel-edit-form";

        const editInput = document.createElement("input");
        editInput.type = "text";
        editInput.className = "duel-edit-input";
        editInput.value = ch.activity;
        editInput.maxLength = 90;
        editInput.setAttribute("aria-label", "Edit challenge activity");

        const saveEditBtn = document.createElement("button");
        saveEditBtn.type = "submit";
        saveEditBtn.className = "copy-link-btn";
        saveEditBtn.textContent = "Save";

        editForm.addEventListener("submit", (ev) => {
          ev.preventDefault();
          const nextTitle = editInput.value.trim();
          if (!nextTitle) return;
          const s = loadState();
          const found = s.challenges.find((item) => item.id === ch.id);
          if (found) found.activity = nextTitle;
          editingDuelId = null;
          saveState(s);
          renderAll();
          showToast("Challenge updated");
        });

        editForm.append(editInput, saveEditBtn);
        bodyNode = editForm;
      } else {
        const h4 = document.createElement("h4");
        h4.textContent = ch.activity;
        bodyNode = h4;
      }

      const btns = document.createElement("div");
      btns.className = "challenge-btns";

      const doneBtn = document.createElement("button");
      doneBtn.type = "button";
      doneBtn.className = `done-btn${ch.completed ? " checked" : ""}`;
      doneBtn.textContent = ch.completed ? "✓ Completed" : "Complete Duel";
      doneBtn.addEventListener("click", () => {
        const s = loadState();
        const found = s.challenges.find((item) => item.id === ch.id);
        if (!found) return;
        found.completed = !found.completed;
        saveState(s);
        if (found.completed) {
          upsertTrackerItem(`Duel: ${found.activity}`, true);
        } else {
          renderAll();
        }
      });

      const shareUrl = buildChallengeShareUrl(ch);

      const openBtn = document.createElement("a");
      openBtn.className = "save-btn";
      openBtn.href = shareUrl;
      openBtn.textContent = "Preview ↗";

      btns.append(doneBtn, openBtn);

      // Direct copy-pasteable link bar (never triggers OS share sheet)
      const linkRow = document.createElement("div");
      linkRow.className = "share-link-row";

      const linkInput = document.createElement("input");
      linkInput.type = "text";
      linkInput.readOnly = true;
      linkInput.className = "share-link-input";
      linkInput.value = shareUrl;
      linkInput.setAttribute("aria-label", `Shareable challenge link for ${ch.activity}`);
      linkInput.addEventListener("click", () => linkInput.select());

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "copy-link-btn";
      copyBtn.textContent = "Copy Link";
      copyBtn.addEventListener("click", () => copyUrlToClipboard(shareUrl, linkInput, copyBtn));

      linkRow.append(linkInput, copyBtn);

      li.append(top, bodyNode, btns, linkRow);
      challengeListEl.appendChild(li);
    });

    // 100% Real Squad Board (You + real friends from created/accepted duels)
    const friendStats = new Map();
    state.challenges.forEach((ch) => {
      const friendName = (ch.incoming ? ch.from : ch.friend || "").trim();
      if (!friendName) return;
      const curr = friendStats.get(friendName) || { active: 0, done: 0 };
      if (ch.completed) curr.done += 1;
      else curr.active += 1;
      friendStats.set(friendName, curr);
    });

    const realFriends = Array.from(friendStats.entries()).map(([name, st]) => ({
      name,
      sub:
        st.done > 0
          ? `${st.done} completed duel${st.done === 1 ? "" : "s"} with you`
          : `${st.active} active duel${st.active === 1 ? "" : "s"} with you`,
      xpLabel: st.done > 0 ? `${st.done * 50} duel XP` : "Invited",
      sortScore: st.done * 50,
      isMe: false,
    }));

    const roster = [
      {
        name: `${state.displayName || "You"} (You)`,
        sub: `Lv.${g.current.level} ${g.current.name} · ${g.streak}d streak`,
        xpLabel: `${g.xp} XP`,
        sortScore: g.xp + 0.5,
        isMe: true,
      },
      ...realFriends,
    ].sort((a, b) => b.sortScore - a.sortScore);

    emptySquadNote.hidden = realFriends.length > 0;

    squadListEl.replaceChildren();
    roster.forEach((member, idx) => {
      const li = document.createElement("li");
      li.className = `squad-item${member.isMe ? " is-me" : ""}`;

      const left = document.createElement("div");
      left.className = "squad-left";

      const rank = document.createElement("span");
      rank.className = "squad-rank";
      rank.textContent = String(idx + 1);

      const info = document.createElement("div");
      const nameEl = document.createElement("span");
      nameEl.className = "squad-name";
      nameEl.textContent = member.name;
      const subEl = document.createElement("span");
      subEl.className = "squad-sub";
      subEl.textContent = member.sub;

      info.append(nameEl, subEl);
      left.append(rank, info);

      const xpEl = document.createElement("span");
      xpEl.className = "squad-xp";
      xpEl.textContent = member.xpLabel;

      li.append(left, xpEl);
      squadListEl.appendChild(li);
    });
  }

  function renderProgressLog(weekItems) {
    const filtered = weekItems.filter((item) => {
      if (activeLogFilter === "done") return item.completed;
      if (activeLogFilter === "todo") return !item.completed;
      return true;
    });

    trackerList.replaceChildren();
    emptyLogState.hidden = filtered.length > 0;
    if (filtered.length === 0) {
      emptyLogState.textContent =
        weekItems.length === 0
          ? "No activities logged yet this week. Discover ideas or log an offline win above!"
          : activeLogFilter === "done"
            ? "No finished activities yet — tick one off when you're done!"
            : "All caught up! No pending activities left.";
    }

    filtered.forEach((item) => {
      const li = document.createElement("li");
      li.className = `tracker-item${item.completed ? " completed" : ""}`;

      const toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = "tracker-toggle";

      const circle = document.createElement("span");
      circle.className = "check-circle";
      circle.textContent = "✓";

      const meta = document.createElement("span");
      meta.className = "tracker-meta";

      const titleSpan = document.createElement("span");
      titleSpan.className = "tracker-title";
      titleSpan.textContent = item.title;

      const subSpan = document.createElement("span");
      subSpan.className = "tracker-day";
      subSpan.textContent = item.completed
        ? `Completed · ${item.completedDate || "This week"} (+50 XP)`
        : "Saved for this week";

      meta.append(titleSpan, subSpan);
      toggleBtn.append(circle, meta);
      toggleBtn.addEventListener("click", () => toggleTrackerItem(item.key));

      const rowActions = document.createElement("div");
      rowActions.className = "tracker-row-actions";

      const shareMini = document.createElement("button");
      shareMini.type = "button";
      shareMini.className = "tracker-share-mini";
      shareMini.title = "Share activity highlight";
      shareMini.setAttribute("aria-label", `Share highlight for ${item.title}`);
      shareMini.textContent = "↗";
      shareMini.addEventListener("click", () =>
        openShareHighlight(item.title, "Completed offline in Singapore 🌿")
      );

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "tracker-remove";
      removeBtn.setAttribute("aria-label", `Remove ${item.title}`);
      removeBtn.textContent = "×";
      removeBtn.addEventListener("click", () => removeTrackerItem(item.key));

      rowActions.append(shareMini, removeBtn);
      li.append(toggleBtn, rowActions);
      trackerList.appendChild(li);
    });
  }

  function syncSuggestionCards() {
    const state = loadState();
    const { weekId } = getCurrentWeekInfo();
    const map = new Map(
      state.items.filter((i) => i.weekId === weekId).map((item) => [item.key, item])
    );

    activitiesList.querySelectorAll(".activity-card").forEach((card) => {
      const key = card.dataset.key;
      const tracked = map.get(key);
      const isDone = Boolean(tracked && tracked.completed);
      const isSaved = Boolean(tracked && !tracked.completed);

      card.classList.toggle("is-done", isDone);

      const statusPill = card.querySelector(".activity-status-pill");
      if (statusPill) {
        statusPill.textContent = isDone ? "✓ Checked in" : isSaved ? "Saved to log" : "Offline pick";
      }

      const doneBtn = card.querySelector(".done-btn");
      if (doneBtn) {
        doneBtn.classList.toggle("checked", isDone);
        doneBtn.setAttribute("aria-pressed", String(isDone));
        doneBtn.textContent = isDone ? "✓ Done Today" : "Mark as Done";
      }

      const saveBtn = card.querySelector(".save-btn");
      if (saveBtn) {
        saveBtn.hidden = isDone;
        saveBtn.classList.toggle("saved", isSaved);
        saveBtn.textContent = isSaved ? "Saved" : "Save";
      }
    });
  }

  function renderSuggestions(activities, metaLabel, isOfflineFallback = false, fallbackNote = "") {
    currentSuggestions = activities;
    resultsMetaTag.textContent = isOfflineFallback ? "Offline Picks" : metaLabel;
    resultsKicker.textContent = isOfflineFallback ? "Curated Local Backup" : "Ready Offline";
    offlineFallbackBanner.hidden = !isOfflineFallback;
    if (isOfflineFallback) {
      offlineFallbackReason.textContent = fallbackNote || "Showing curated local ideas while offline.";
    }
    activitiesList.replaceChildren();

    activities.forEach((activity, idx) => {
      const key = makeActivityKey(activity.title);

      const article = document.createElement("article");
      article.className = "activity-card";
      article.dataset.key = key;

      const topRow = document.createElement("div");
      topRow.className = "activity-top-row";

      const badge = document.createElement("span");
      badge.className = "activity-number";
      badge.textContent = `Pick 0${idx + 1}`;

      const statusPill = document.createElement("span");
      statusPill.className = "activity-status-pill";
      statusPill.textContent = "Offline pick";

      topRow.append(badge, statusPill);

      const heading = document.createElement("h3");
      heading.textContent = activity.title;

      const desc = document.createElement("p");
      desc.className = "activity-desc";
      desc.textContent = activity.description;

      const suitBox = document.createElement("div");
      suitBox.className = "suit-box";

      const suitLabel = document.createElement("span");
      suitLabel.className = "suit-label";
      suitLabel.textContent = "Why it suits you";

      const suitText = document.createElement("span");
      suitText.textContent = activity.whyItSuitsYou;
      suitBox.append(suitLabel, suitText);

      const actions = document.createElement("div");
      actions.className = "card-actions";

      const saveBtn = document.createElement("button");
      saveBtn.type = "button";
      saveBtn.className = "save-btn";
      saveBtn.textContent = "Save";
      saveBtn.addEventListener("click", () => {
        const state = loadState();
        const { weekId } = getCurrentWeekInfo();
        const existing = state.items.find((i) => i.key === key && i.weekId === weekId);
        if (existing && !existing.completed) {
          removeTrackerItem(key);
        } else {
          upsertTrackerItem(activity.title, false);
        }
      });

      const shareBtn = document.createElement("button");
      shareBtn.type = "button";
      shareBtn.className = "save-btn";
      shareBtn.textContent = "Share ↗";
      shareBtn.addEventListener("click", () =>
        openShareHighlight(activity.title, activity.whyItSuitsYou)
      );

      const challengeBtn = document.createElement("button");
      challengeBtn.type = "button";
      challengeBtn.className = "save-btn";
      challengeBtn.textContent = "Challenge ⚡";
      challengeBtn.addEventListener("click", () => {
        challengeActivityInput.value = activity.title;
        switchTab("social");
        challengeFriendInput.focus();
      });

      const doneBtn = document.createElement("button");
      doneBtn.type = "button";
      doneBtn.className = "done-btn";
      doneBtn.textContent = "Mark as Done";
      doneBtn.addEventListener("click", () => {
        const state = loadState();
        const { weekId } = getCurrentWeekInfo();
        const existing = state.items.find((i) => i.key === key && i.weekId === weekId);
        upsertTrackerItem(activity.title, !(existing && existing.completed));
      });

      actions.append(saveBtn, shareBtn, challengeBtn, doneBtn);
      article.append(topRow, heading, desc, suitBox, actions);
      activitiesList.appendChild(article);
    });

    syncSuggestionCards();
    resultsSection.hidden = false;
    resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // --- Event Wiring ---
  function setupSingleSelect(container) {
    if (!container) return;
    container.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-chip");
      if (!btn) return;
      container.querySelectorAll(".filter-chip").forEach((chip) => {
        const active = chip === btn;
        chip.classList.toggle("active", active);
        chip.setAttribute("aria-pressed", String(active));
      });
    });
  }

  interestContainer.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-chip");
    if (!btn) return;
    const next = !btn.classList.contains("active");
    btn.classList.toggle("active", next);
    btn.setAttribute("aria-pressed", String(next));
    if (next) errorBox.hidden = true;
  });

  quickBudgetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      budgetInput.value = btn.dataset.budget;
      quickBudgetBtns.forEach((b) => b.classList.toggle("active", b === btn));
      errorBox.hidden = true;
    });
  });

  budgetInput.addEventListener("input", () => {
    const current = budgetInput.value.trim();
    quickBudgetBtns.forEach((btn) => btn.classList.toggle("active", btn.dataset.budget === current));
    errorBox.hidden = true;
  });

  function updateBentoVisibility() {
    if (activeTab === "progress") {
      compactBentoBar.hidden = true;
      bentoDashboard.hidden = false;
    } else {
      compactBentoBar.hidden = false;
      bentoDashboard.hidden = !bentoExpandedOnMobile;
      compactBentoBar.setAttribute("aria-expanded", String(bentoExpandedOnMobile));
      compactChevronEl.textContent = bentoExpandedOnMobile ? "Hide ▴" : "Dashboard ▾";
    }
  }

  compactBentoBar.addEventListener("click", () => {
    bentoExpandedOnMobile = !bentoExpandedOnMobile;
    updateBentoVisibility();
  });

  function switchTab(tabName) {
    activeTab = tabName;
    Object.entries(tabViews).forEach(([key, el]) => {
      el.hidden = key !== tabName;
    });
    navPills.forEach((pill) => {
      const active = pill.dataset.tab === tabName;
      pill.classList.toggle("active", active);
      if (active) pill.setAttribute("aria-current", "page");
      else pill.removeAttribute("aria-current");
    });
    updateBentoVisibility();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  navPills.forEach((pill) => pill.addEventListener("click", () => switchTab(pill.dataset.tab)));

  logFilterContainer.addEventListener("click", (e) => {
    const btn = e.target.closest(".mini-tab");
    if (!btn) return;
    activeLogFilter = btn.dataset.filter;
    logFilterContainer.querySelectorAll(".mini-tab").forEach((t) => {
      const active = t === btn;
      t.classList.toggle("active", active);
      t.setAttribute("aria-selected", String(active));
    });
    renderAll();
  });

  quickLogForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = quickLogInput.value.trim();
    if (!title) return;
    upsertTrackerItem(title, true);
    quickLogInput.value = "";
    showToast("+50 XP logged!");
  });

  goalDecBtn.addEventListener("click", () => adjustGoal(-1));
  goalIncBtn.addEventListener("click", () => adjustGoal(1));
  dailyDecBtn.addEventListener("click", () => adjustDailyGoal(-1));
  dailyIncBtn.addEventListener("click", () => adjustDailyGoal(1));

  notifToggleBtn.addEventListener("click", togglePushNotifications);
  enableNotifBtn.addEventListener("click", togglePushNotifications);
  testNotifBtn.addEventListener("click", () => {
    const state = loadState();
    firePushNotification(
      "Daily Goal Reminder 🌿",
      `Time to touch grass in Singapore! Complete ${state.dailyGoal} offline break today.`
    );
  });

  // Challenge form
  challengeForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const from = challengeSenderInput.value.trim() || "You";
    const friend = challengeFriendInput.value.trim();
    const activity = challengeActivityInput.value.trim();
    const winEl = challengeWindowContainer.querySelector(".filter-chip.active");
    const windowVal = winEl ? winEl.dataset.value : "Today";

    if (!friend || !activity) return;

    let shortCode = null;
    if (navigator.onLine) {
      try {
        const res = await fetch("/api/challenges", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ from, friend, activity, window: windowVal }),
        });
        if (res.ok) {
          const created = await res.json();
          shortCode = created.id || null;
        }
      } catch {
        // Fallback to URL-encoded challenge param offline
      }
    }

    const state = loadState();
    state.displayName = from;
    const challenge = {
      id: `ch_${Date.now()}`,
      shortCode,
      from,
      friend,
      activity,
      window: windowVal,
      completed: false,
      incoming: false,
      createdAt: Date.now(),
    };
    state.challenges.unshift(challenge);
    saveState(state);
    renderAll();

    challengeFriendInput.value = "";
    challengeActivityInput.value = "";

    const inviteUrl = buildChallengeShareUrl(challenge);
    copyUrlToClipboard(inviteUrl);
  });

  inviteAcceptBtn.addEventListener("click", () => {
    if (!pendingInvite) return;
    const state = loadState();
    state.challenges.unshift({
      id: `ch_in_${Date.now()}`,
      shortCode: pendingInvite.shortCode || null,
      from: pendingInvite.from,
      friend: pendingInvite.to,
      activity: pendingInvite.activity,
      window: pendingInvite.window,
      completed: false,
      incoming: true,
      createdAt: Date.now(),
    });
    saveState(state);
    inviteBanner.hidden = true;
    window.history.replaceState({}, "", "/");
    renderAll();
    switchTab("social");
    showToast("Challenge accepted! +25 XP ⚡");
  });

  inviteDismissBtn.addEventListener("click", () => {
    inviteBanner.hidden = true;
    window.history.replaceState({}, "", "/");
  });

  // Share Highlight Modal events
  shareWeeklyBtn.addEventListener("click", () => {
    const state = loadState();
    const g = computeGamification(state);
    openShareHighlight(
      `${g.weekDone} Offline Breaks This Week`,
      `Lv.${g.current.level} ${g.current.name} · Touching grass across Singapore 🌿`
    );
  });

  closeShareModalBtn.addEventListener("click", () => {
    shareModal.hidden = true;
  });

  shareModal.addEventListener("click", (e) => {
    if (e.target === shareModal) shareModal.hidden = true;
  });

  nativeShareBtn.addEventListener("click", () => {
    if (!activeHighlight) return;
    const caption = `🌿 Touch Grass Highlight: "${activeHighlight.title}" — ${activeHighlight.streak}d streak · ${activeHighlight.weekDone} offline breaks this week · ${activeHighlight.xp} XP!`;
    shareOrCopyText("Touch Grass Highlight", caption, window.location.origin);
  });

  copyHighlightBtn.addEventListener("click", async () => {
    if (!activeHighlight) return;
    const caption = `🌿 Touch Grass Singapore Highlight: "${activeHighlight.title}"\n${activeHighlight.subtitle}\n🔥 ${activeHighlight.streak}-day streak | ✅ ${activeHighlight.weekDone} this week | ⚡ ${activeHighlight.xp} XP`;
    try {
      await navigator.clipboard.writeText(caption);
      showToast("Highlight caption copied!");
    } catch {
      showToast("Couldn't access clipboard");
    }
  });

  downloadHighlightBtn.addEventListener("click", downloadHighlightPng);

  // Sync Panel events
  copySyncBtn.addEventListener("click", async () => {
    const state = loadState();
    try {
      await navigator.clipboard.writeText(state.syncId);
      showToast(`Sync Code ${state.syncId} copied!`);
    } catch {
      showToast(`Sync Code: ${state.syncId}`);
    }
  });

  syncNowBtn.addEventListener("click", async () => {
    const ok = await pullAndMergeSync();
    if (ok) showToast("All sessions synced!");
  });

  syncJoinForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const code = syncJoinInput.value.trim().toUpperCase();
    if (code.length < 4) {
      showToast("Enter a valid Sync Code");
      return;
    }
    const ok = await pullAndMergeSync(code);
    if (ok) syncJoinInput.value = "";
  });

  window.addEventListener("online", () => {
    showToast("Back online — syncing your offline progress…");
    pullAndMergeSync();
  });

  window.addEventListener("offline", () => {
    setSyncPill("offline", "Offline · Saved");
    showToast("You're offline — progress saves locally & syncs later");
  });

  retryAiBtn.addEventListener("click", () => {
    form.requestSubmit();
  });

  // Activity Form Submit (Existing Gemini 4 Integration + Curated Offline Fallback)
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorBox.hidden = true;

    const activeTime = timeContainer.querySelector(".filter-chip.active");
    const activeRegion = regionContainer.querySelector(".filter-chip.active");
    const activeVibe = vibeContainer.querySelector(".filter-chip.active");
    const activeCompany = companyContainer.querySelector(".filter-chip.active");
    const activeSetting = settingContainer.querySelector(".filter-chip.active");
    const activeInterests = Array.from(
      interestContainer.querySelectorAll(".filter-chip.active")
    ).map((el) => el.dataset.value);

    const budgetVal = budgetInput.value.trim();
    const parsedBudget = Number(budgetVal);

    if (!activeTime) {
      errorBox.textContent = "Please select how much free time you have.";
      errorBox.hidden = false;
      return;
    }
    if (budgetVal === "" || Number.isNaN(parsedBudget) || parsedBudget < 0) {
      errorBox.textContent = "Please enter a valid budget in SGD (0 or higher).";
      errorBox.hidden = false;
      budgetInput.focus();
      return;
    }
    if (!activeRegion) {
      errorBox.textContent = "Please choose a part of Singapore.";
      errorBox.hidden = false;
      return;
    }
    if (activeInterests.length === 0) {
      errorBox.textContent = "Pick at least one interest so we can tailor your ideas.";
      errorBox.hidden = false;
      return;
    }

    const requestPayload = {
      freeTime: activeTime.dataset.value,
      budget: parsedBudget,
      region: activeRegion.dataset.value,
      interests: activeInterests,
      vibe: activeVibe ? activeVibe.dataset.value : "",
      company: activeCompany ? activeCompany.dataset.value : "",
      setting: activeSetting ? activeSetting.dataset.value : "",
    };

    if (!navigator.onLine) {
      const offlinePicks = pickOfflineFallbackActivities(requestPayload);
      renderSuggestions(
        offlinePicks,
        `${requestPayload.region} · ${requestPayload.freeTime}`,
        true,
        "You're offline — showing curated Singapore spots matched to your filters."
      );
      return;
    }

    submitBtn.disabled = true;
    submitLabel.textContent = "Curating Your Break…";
    loadingCard.hidden = false;

    try {
      const response = await fetch("/api/activities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestPayload),
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (response.status >= 500) {
          const offlinePicks = pickOfflineFallbackActivities(requestPayload);
          renderSuggestions(
            offlinePicks,
            `${requestPayload.region} · ${requestPayload.freeTime}`,
            true,
            payload.error || "Gemini is temporarily busy — showing curated Singapore backup picks."
          );
          return;
        }
        throw new Error(payload.error || "Something went wrong while fetching suggestions.");
      }
      if (!Array.isArray(payload.activities) || payload.activities.length === 0) {
        throw new Error("No suggestions were returned. Please try again.");
      }

      renderSuggestions(
        payload.activities,
        `${requestPayload.region} · ${requestPayload.freeTime}`,
        false
      );
    } catch (err) {
      if (err instanceof TypeError) {
        const offlinePicks = pickOfflineFallbackActivities(requestPayload);
        renderSuggestions(
          offlinePicks,
          `${requestPayload.region} · ${requestPayload.freeTime}`,
          true,
          "Connection interrupted — showing curated Singapore spots instead."
        );
      } else {
        errorBox.textContent = err.message || "Unable to connect right now. Please try again.";
        errorBox.hidden = false;
      }
    } finally {
      loadingCard.hidden = true;
      submitBtn.disabled = false;
      submitLabel.textContent =
        currentSuggestions.length > 0 ? "Refresh 3 Fresh Ideas" : "Suggest 3 Offline Activities";
    }
  });

  // --- Boot ---
  setupSingleSelect(timeContainer);
  setupSingleSelect(regionContainer);
  setupSingleSelect(vibeContainer);
  setupSingleSelect(companyContainer);
  setupSingleSelect(settingContainer);
  setupSingleSelect(challengeWindowContainer);
  initTheme();
  checkIncomingChallengeParam();
  renderAll();

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker
      .register("/sw.js")
      .then((reg) => {
        swRegistration = reg;
      })
      .catch(() => {});
  }

  if (navigator.onLine) {
    pullAndMergeSync();
  } else {
    setSyncPill("offline", "Offline · Saved");
  }
})();
