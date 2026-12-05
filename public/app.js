(() => {
  const STORAGE_KEY = "touch_grass_weekly_tracker_v1";
  const WEEKLY_GOAL = 3;

  // DOM References
  const form = document.getElementById("activity-form");
  const timeContainer = document.getElementById("time-options");
  const regionContainer = document.getElementById("region-options");
  const interestContainer = document.getElementById("interest-options");
  const budgetInput = document.getElementById("budget-input");
  const quickBudgetBtns = document.querySelectorAll(".mini-pill[data-budget]");
  const errorBox = document.getElementById("form-error");
  const submitBtn = document.getElementById("submit-btn");
  const submitLabel = submitBtn.querySelector(".btn-label");
  const loadingCard = document.getElementById("loading-card");
  const resultsSection = document.getElementById("results-section");
  const activitiesList = document.getElementById("activities-list");

  // Tracker DOM References
  const weekLabel = document.getElementById("week-label");
  const weeklyDoneCount = document.getElementById("weekly-done-count");
  const trackerMessage = document.getElementById("tracker-message");
  const progressBarWrap = document.getElementById("progress-bar-wrap");
  const progressFill = document.getElementById("progress-fill");
  const progressGoalText = document.getElementById("progress-goal-text");
  const trackerList = document.getElementById("tracker-list");

  let currentSuggestions = [];

  // Compute Monday-Sunday bounds for the current week
  function getCurrentWeekInfo() {
    const now = new Date();
    const day = now.getDay(); // 0 = Sun, 1 = Mon, ...
    const diffToMonday = day === 0 ? -6 : 1 - day;

    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMonday);
    const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);

    const yyyy = monday.getFullYear();
    const mm = String(monday.getMonth() + 1).padStart(2, "0");
    const dd = String(monday.getDate()).padStart(2, "0");
    const weekId = `${yyyy}-${mm}-${dd}`;

    const fmt = new Intl.DateTimeFormat("en-SG", { day: "numeric", month: "short" });
    const rangeLabel = `This Week · ${fmt.format(monday)} – ${fmt.format(sunday)}`;

    return { weekId, rangeLabel };
  }

  function makeActivityKey(title) {
    return title.trim().toLowerCase().replace(/\s+/g, " ");
  }

  function loadWeekItems() {
    const { weekId } = getCurrentWeekInfo();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.weekId !== weekId || !Array.isArray(parsed.items)) {
        return [];
      }
      return parsed.items;
    } catch {
      return [];
    }
  }

  function saveWeekItems(items) {
    const { weekId } = getCurrentWeekInfo();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ weekId, items }));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }

  function upsertTrackerItem(title, completed) {
    const items = loadWeekItems();
    const key = makeActivityKey(title);
    const existing = items.find((item) => item.key === key);

    if (existing) {
      existing.completed = completed;
    } else {
      items.push({
        key,
        title: title.trim(),
        completed,
        addedAt: Date.now(),
      });
    }

    saveWeekItems(items);
    renderTracker();
    syncSuggestionCards();
  }

  function toggleTrackerItem(key) {
    const items = loadWeekItems();
    const target = items.find((item) => item.key === key);
    if (!target) return;
    target.completed = !target.completed;
    saveWeekItems(items);
    renderTracker();
    syncSuggestionCards();
  }

  function removeTrackerItem(key) {
    const items = loadWeekItems().filter((item) => item.key !== key);
    saveWeekItems(items);
    renderTracker();
    syncSuggestionCards();
  }

  function renderTracker() {
    const { rangeLabel } = getCurrentWeekInfo();
    weekLabel.textContent = rangeLabel;

    const items = loadWeekItems();
    const doneCount = items.filter((item) => item.completed).length;

    weeklyDoneCount.textContent = String(doneCount);
    const pct = Math.min(100, Math.round((doneCount / WEEKLY_GOAL) * 100));
    progressFill.style.width = `${pct}%`;
    progressBarWrap.setAttribute("aria-valuenow", String(Math.min(doneCount, WEEKLY_GOAL)));

    if (doneCount === 0) {
      progressGoalText.textContent = `0 of ${WEEKLY_GOAL} mindful breaks this week`;
      trackerMessage.textContent =
        "Tick off an activity whenever you swap screen time for real life.";
    } else if (doneCount < WEEKLY_GOAL) {
      progressGoalText.textContent = `${doneCount} of ${WEEKLY_GOAL} mindful breaks this week`;
      trackerMessage.textContent =
        doneCount === 1
          ? "Lovely start — even one offline break resets your day."
          : "You’re building a calm, steady offline rhythm this week.";
    } else {
      progressGoalText.textContent = `${doneCount} offline ${
        doneCount === 1 ? "activity" : "activities"
      } completed this week 🌿`;
      trackerMessage.textContent =
        "Weekly goal reached! Enjoy the fresh air and unhurried pace.";
    }

    trackerList.replaceChildren();
    items.forEach((item) => {
      const li = document.createElement("li");
      li.className = `tracker-item${item.completed ? " completed" : ""}`;

      const toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = "tracker-toggle";
      toggleBtn.setAttribute(
        "aria-label",
        `${item.completed ? "Mark as not done" : "Mark as done"}: ${item.title}`
      );

      const circle = document.createElement("span");
      circle.className = "check-circle";
      circle.setAttribute("aria-hidden", "true");
      circle.textContent = "✓";

      const titleSpan = document.createElement("span");
      titleSpan.className = "tracker-title";
      titleSpan.textContent = item.title;

      toggleBtn.append(circle, titleSpan);
      toggleBtn.addEventListener("click", () => toggleTrackerItem(item.key));

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "tracker-remove";
      removeBtn.setAttribute("aria-label", `Remove ${item.title} from tracker`);
      removeBtn.textContent = "×";
      removeBtn.addEventListener("click", () => removeTrackerItem(item.key));

      li.append(toggleBtn, removeBtn);
      trackerList.appendChild(li);
    });
  }

  function syncSuggestionCards() {
    const items = loadWeekItems();
    const map = new Map(items.map((item) => [item.key, item]));

    const cards = activitiesList.querySelectorAll(".activity-card");
    cards.forEach((card) => {
      const key = card.dataset.key;
      const tracked = map.get(key);
      const isDone = Boolean(tracked && tracked.completed);
      const isSaved = Boolean(tracked && !tracked.completed);

      card.classList.toggle("is-done", isDone);

      const doneBtn = card.querySelector(".done-btn");
      if (doneBtn) {
        doneBtn.classList.toggle("checked", isDone);
        doneBtn.setAttribute("aria-pressed", String(isDone));
        doneBtn.textContent = isDone ? "✓ Completed This Week" : "Mark as Done";
      }

      const saveBtn = card.querySelector(".save-btn");
      if (saveBtn) {
        saveBtn.hidden = isDone;
        saveBtn.classList.toggle("saved", isSaved);
        saveBtn.textContent = isSaved ? "Saved to Week" : "Save for Later";
      }
    });
  }

  function renderSuggestions(activities) {
    currentSuggestions = activities;
    activitiesList.replaceChildren();

    activities.forEach((activity, idx) => {
      const key = makeActivityKey(activity.title);

      const article = document.createElement("article");
      article.className = "activity-card";
      article.dataset.key = key;

      const badge = document.createElement("span");
      badge.className = "activity-number";
      badge.textContent = `Idea ${idx + 1}`;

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
      saveBtn.textContent = "Save for Later";
      saveBtn.addEventListener("click", () => {
        const existing = loadWeekItems().find((i) => i.key === key);
        if (existing && !existing.completed) {
          removeTrackerItem(key);
        } else {
          upsertTrackerItem(activity.title, false);
        }
      });

      const doneBtn = document.createElement("button");
      doneBtn.type = "button";
      doneBtn.className = "done-btn";
      doneBtn.textContent = "Mark as Done";
      doneBtn.addEventListener("click", () => {
        const existing = loadWeekItems().find((i) => i.key === key);
        const nextDone = !(existing && existing.completed);
        upsertTrackerItem(activity.title, nextDone);
      });

      actions.append(saveBtn, doneBtn);
      article.append(badge, heading, desc, suitBox, actions);
      activitiesList.appendChild(article);
    });

    syncSuggestionCards();
    resultsSection.hidden = false;
    resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // Single-select pill groups
  function setupSingleSelect(container) {
    container.addEventListener("click", (e) => {
      const btn = e.target.closest(".choice-pill");
      if (!btn) return;
      container.querySelectorAll(".choice-pill").forEach((pill) => {
        const active = pill === btn;
        pill.classList.toggle("active", active);
        pill.setAttribute("aria-pressed", String(active));
      });
    });
  }

  // Multi-select pill group
  interestContainer.addEventListener("click", (e) => {
    const btn = e.target.closest(".choice-pill");
    if (!btn) return;
    const next = !btn.classList.contains("active");
    btn.classList.toggle("active", next);
    btn.setAttribute("aria-pressed", String(next));
    if (next) hideError();
  });

  // Budget quick presets
  quickBudgetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      budgetInput.value = btn.dataset.budget;
      syncBudgetPills();
      hideError();
    });
  });

  budgetInput.addEventListener("input", () => {
    syncBudgetPills();
    hideError();
  });

  function syncBudgetPills() {
    const current = budgetInput.value.trim();
    quickBudgetBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.budget === current);
    });
  }

  function showError(msg) {
    errorBox.textContent = msg;
    errorBox.hidden = false;
  }

  function hideError() {
    errorBox.hidden = true;
    errorBox.textContent = "";
  }

  setupSingleSelect(timeContainer);
  setupSingleSelect(regionContainer);
  renderTracker();

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    hideError();

    const activeTime = timeContainer.querySelector(".choice-pill.active");
    const activeRegion = regionContainer.querySelector(".choice-pill.active");
    const activeInterests = Array.from(
      interestContainer.querySelectorAll(".choice-pill.active")
    ).map((el) => el.dataset.value);

    const budgetVal = budgetInput.value.trim();
    const parsedBudget = Number(budgetVal);

    if (!activeTime) {
      showError("Please select how much free time you have.");
      return;
    }

    if (budgetVal === "" || Number.isNaN(parsedBudget) || parsedBudget < 0) {
      showError("Please enter a valid budget in SGD (0 or more).");
      budgetInput.focus();
      return;
    }

    if (!activeRegion) {
      showError("Please choose which part of Singapore you’re in.");
      return;
    }

    if (activeInterests.length === 0) {
      showError("Pick at least one interest so we can tailor your ideas.");
      return;
    }

    submitBtn.disabled = true;
    submitLabel.textContent = "Finding Calm Spots…";
    loadingCard.hidden = false;

    try {
      const response = await fetch("/api/activities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          freeTime: activeTime.dataset.value,
          budget: parsedBudget,
          region: activeRegion.dataset.value,
          interests: activeInterests,
        }),
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload.error || "Something went wrong while fetching suggestions.");
      }

      if (!Array.isArray(payload.activities) || payload.activities.length === 0) {
        throw new Error("No suggestions were returned. Please try again.");
      }

      renderSuggestions(payload.activities);
    } catch (err) {
      showError(err.message || "Unable to connect right now. Please try again.");
    } finally {
      loadingCard.hidden = true;
      submitBtn.disabled = false;
      submitLabel.textContent =
        currentSuggestions.length > 0 ? "Suggest 3 Fresh Ideas" : "Suggest Offline Activities";
    }
  });
})();
