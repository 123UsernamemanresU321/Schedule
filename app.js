(() => {
  const DAYS = [
    { key: "Mon", label: "Monday" },
    { key: "Tue", label: "Tuesday" },
    { key: "Wed", label: "Wednesday" },
    { key: "Thu", label: "Thursday" },
    { key: "Fri", label: "Friday" }
  ];

  const START_TIME = "07:40";
  const SCHEDULE_DEF = [
    { id: "tutor", label: "Tutor", minutes: 5, type: "tutor", editable: true },
    { id: "p1", label: "Period 1", minutes: 60, type: "class", editable: true },
    { id: "p2", label: "Period 2", minutes: 60, type: "class", editable: true },
    { id: "break1", label: "Break 1", minutes: 20, type: "break", editable: false },
    { id: "p3", label: "Period 3", minutes: 60, type: "class", editable: true },
    { id: "p4", label: "Period 4", minutes: 55, type: "class", editable: true },
    { id: "lunch", label: "Lunch", minutes: 60, type: "lunch", editable: false },
    { id: "p5", label: "Period 5", minutes: 50, type: "class", editable: true },
    { id: "p6", label: "Period 6", minutes: 60, type: "class", editable: true }
  ];

  const STORAGE_KEY = "timetablePro.v1";

  const defaultState = {
    version: 1,
    timetable: {
      Mon: {
        tutor: { subject: "Tutor Time", room: "HQ", teacher: "Ms Perez", notes: "Announcements" },
        p1: { subject: "Mathematics", room: "A1", teacher: "Mr Wong", notes: "Algebra recap" },
        p2: { subject: "English", room: "B4", teacher: "Ms Patel", notes: "Poetry week" },
        p3: { subject: "Science", room: "Lab 2", teacher: "Dr Kim", notes: "Safety goggles" },
        p4: { subject: "History", room: "C3", teacher: "Ms Lopez", notes: "Primary sources" },
        p5: { subject: "Art", room: "Studio", teacher: "Mr Brown", notes: "Sketching" },
        p6: { subject: "PE", room: "Gym", teacher: "Coach Miles", notes: "Bring trainers" }
      },
      Tue: {
        tutor: { subject: "Tutor Time", room: "HQ", teacher: "Ms Perez", notes: "Check-in" },
        p1: { subject: "Biology", room: "Lab 1", teacher: "Dr Singh", notes: "Microscope lab" },
        p2: { subject: "Geography", room: "D2", teacher: "Ms Torres", notes: "Map skills" },
        p3: { subject: "Mathematics", room: "A1", teacher: "Mr Wong", notes: "Geometry" },
        p4: { subject: "Music", room: "Hall", teacher: "Mr Reed", notes: "Rhythm practice" },
        p5: { subject: "Design", room: "Tech", teacher: "Ms Chen", notes: "Prototype" },
        p6: { subject: "English", room: "B4", teacher: "Ms Patel", notes: "Essay draft" }
      },
      Wed: {
        tutor: { subject: "Tutor Time", room: "HQ", teacher: "Ms Perez", notes: "Mentor groups" },
        p1: { subject: "Chemistry", room: "Lab 3", teacher: "Dr Kim", notes: "Lab coats" },
        p2: { subject: "History", room: "C3", teacher: "Ms Lopez", notes: "Debate" },
        p3: { subject: "Mathematics", room: "A1", teacher: "Mr Wong", notes: "Problem sets" },
        p4: { subject: "Language", room: "B1", teacher: "Ms Nguyen", notes: "Speaking" },
        p5: { subject: "Computing", room: "IT", teacher: "Mr Carter", notes: "Algorithm basics" },
        p6: { subject: "Art", room: "Studio", teacher: "Mr Brown", notes: "Color studies" }
      },
      Thu: {
        tutor: { subject: "Tutor Time", room: "HQ", teacher: "Ms Perez", notes: "Reading" },
        p1: { subject: "Physics", room: "Lab 4", teacher: "Dr Allen", notes: "Forces" },
        p2: { subject: "English", room: "B4", teacher: "Ms Patel", notes: "Drama" },
        p3: { subject: "Geography", room: "D2", teacher: "Ms Torres", notes: "Climate" },
        p4: { subject: "Mathematics", room: "A1", teacher: "Mr Wong", notes: "Practice quiz" },
        p5: { subject: "PE", room: "Field", teacher: "Coach Miles", notes: "Team drills" },
        p6: { subject: "Music", room: "Hall", teacher: "Mr Reed", notes: "Ensemble" }
      },
      Fri: {
        tutor: { subject: "Tutor Time", room: "HQ", teacher: "Ms Perez", notes: "Wrap-up" },
        p1: { subject: "Design", room: "Tech", teacher: "Ms Chen", notes: "Portfolio" },
        p2: { subject: "Language", room: "B1", teacher: "Ms Nguyen", notes: "Listening" },
        p3: { subject: "Science", room: "Lab 2", teacher: "Dr Singh", notes: "Review" },
        p4: { subject: "History", room: "C3", teacher: "Ms Lopez", notes: "Documentary" },
        p5: { subject: "Computing", room: "IT", teacher: "Mr Carter", notes: "Project work" },
        p6: { subject: "Assembly", room: "Hall", teacher: "Staff", notes: "Celebrations" }
      }
    },
    subjectColors: {},
    preferences: {
      theme: "system",
      hideFree: false,
      hideNonMatches: false,
      filterText: "",
      examMode: false,
      bellAlerts: false
    }
  };

  const slots = buildScheduleSlots();
  const slotMap = slots.reduce((acc, slot) => {
    acc[slot.id] = slot;
    return acc;
  }, {});

  const cellMap = {};
  const rowMap = {};
  const live = {
    currentDayKey: null,
    currentSlotId: null,
    currentCell: null,
    todayItems: {},
    lastProgressPercent: -1
  };

  const dom = {};
  let state = loadState();
  let deferredInstallPrompt = null;
  let editorTriggerElement = null;
  let bellCheckInterval = null;
  let lastBellMinute = -1;

  init();

  function init() {
    cacheDom();
    buildWeekGrid();
    populateDaySelects();
    renderWeekCells();
    renderTodayView();
    applyPreferences();
    applyTheme();
    updateThemeControls();
    applyExamMode();
    attachListeners();
    updateClockAndStatus();
    setInterval(updateClockAndStatus, 1000);
    // Check for bell alerts every 10 seconds
    bellCheckInterval = setInterval(checkBellAlert, 10000);
    registerServiceWorker();
  }

  function cacheDom() {
    dom.clockTime = document.getElementById("clockTime");
    dom.clockDate = document.getElementById("clockDate");
    dom.nowBadge = document.getElementById("nowBadge");
    dom.nowTitle = document.getElementById("nowTitle");
    dom.nowMeta = document.getElementById("nowMeta");
    dom.nowProgressTrack = document.getElementById("nowProgressTrack");
    dom.nowProgress = document.getElementById("nowProgress");
    dom.nowCountdown = document.getElementById("nowCountdown");
    dom.nextBadge = document.getElementById("nextBadge");
    dom.nextTitle = document.getElementById("nextTitle");
    dom.nextMeta = document.getElementById("nextMeta");
    dom.nextCountdown = document.getElementById("nextCountdown");
    dom.filterInput = document.getElementById("filterInput");
    dom.hideNonMatches = document.getElementById("hideNonMatches");
    dom.hideFree = document.getElementById("hideFree");
    dom.weekViewBtn = document.getElementById("weekViewBtn");
    dom.todayViewBtn = document.getElementById("todayViewBtn");
    dom.printBtn = document.getElementById("printBtn");
    dom.resetBtn = document.getElementById("resetBtn");
    dom.themeToggle = document.getElementById("themeToggle");
    dom.examToggle = document.getElementById("examToggle");
    dom.examToggleAlt = document.getElementById("examToggleAlt");
    dom.tabWeek = document.getElementById("tabWeek");
    dom.tabToday = document.getElementById("tabToday");
    dom.weekView = document.getElementById("weekView");
    dom.todayView = document.getElementById("todayView");
    dom.weekGrid = document.getElementById("weekGrid");
    dom.todayTimeline = document.getElementById("todayTimeline");
    dom.todaySubtitle = document.getElementById("todaySubtitle");
    dom.copyFromDay = document.getElementById("copyFromDay");
    dom.copyToDay = document.getElementById("copyToDay");
    dom.copyToAll = document.getElementById("copyToAll");
    dom.copyDayBtn = document.getElementById("copyDayBtn");
    dom.exportBtn = document.getElementById("exportBtn");
    dom.importFile = document.getElementById("importFile");
    dom.importStatus = document.getElementById("importStatus");
    dom.installCard = document.getElementById("installCard");
    dom.installBtn = document.getElementById("installBtn");
    dom.dismissInstall = document.getElementById("dismissInstall");
    dom.duplicateOpen = document.getElementById("duplicateOpen");
    dom.editorDialog = document.getElementById("editorDialog");
    dom.editorForm = document.getElementById("editorForm");
    dom.editorTitle = document.getElementById("editorTitle");
    dom.editorSlotInfo = document.getElementById("editorSlotInfo");
    dom.editSubject = document.getElementById("editSubject");
    dom.editRoom = document.getElementById("editRoom");
    dom.editTeacher = document.getElementById("editTeacher");
    dom.editNotes = document.getElementById("editNotes");
    dom.editColorToggle = document.getElementById("editColorToggle");
    dom.editColor = document.getElementById("editColor");
    dom.resetColorBtn = document.getElementById("resetColorBtn");
    dom.editorHelp = document.getElementById("editorHelp");
    dom.clearSlotBtn = document.getElementById("clearSlotBtn");
    dom.editorCancel = document.getElementById("editorCancel");
    dom.editorClose = document.getElementById("editorClose");
    dom.themeRadios = Array.from(document.querySelectorAll("input[name='theme']"));
    dom.bellAlertToggle = document.getElementById("bellAlertToggle");
    dom.exportIcsBtn = document.getElementById("exportIcsBtn");
    dom.updateToast = document.getElementById("updateToast");
    dom.updateRefresh = document.getElementById("updateRefresh");
    dom.updateDismiss = document.getElementById("updateDismiss");
  }

  function buildWeekGrid() {
    const table = document.createElement("table");
    table.className = "week-table";
    const caption = document.createElement("caption");
    caption.className = "sr-only";
    caption.textContent = "Weekly timetable";
    table.appendChild(caption);

    const thead = document.createElement("thead");
    const headRow = document.createElement("tr");
    const timeHead = document.createElement("th");
    timeHead.scope = "col";
    timeHead.textContent = "Time";
    headRow.appendChild(timeHead);

    DAYS.forEach((day) => {
      const th = document.createElement("th");
      th.scope = "col";
      th.textContent = day.label;
      th.dataset.dayCol = day.key;
      headRow.appendChild(th);
    });

    thead.appendChild(headRow);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");
    slots.forEach((slot) => {
      const row = document.createElement("tr");
      row.dataset.slotId = slot.id;
      rowMap[slot.id] = row;

      const timeCell = document.createElement("th");
      timeCell.scope = "row";
      const label = document.createElement("span");
      label.className = "time-label";
      label.textContent = slot.label;
      const range = document.createElement("span");
      range.className = "time-range";
      range.textContent = formatTimeRange(slot);
      timeCell.appendChild(label);
      timeCell.appendChild(range);
      row.appendChild(timeCell);

      DAYS.forEach((day) => {
        const td = document.createElement("td");
        td.dataset.dayCol = day.key;
        td.classList.toggle("is-break", slot.type === "break" || slot.type === "lunch");

        const button = document.createElement("button");
        button.type = "button";
        button.className = "cell-button";
        button.dataset.day = day.key;
        button.dataset.slot = slot.id;
        button.setAttribute("aria-label", `${day.label} ${slot.label}`);

        const content = document.createElement("div");
        content.className = "cell-content";
        button.appendChild(content);
        td.appendChild(button);
        row.appendChild(td);

        if (!cellMap[day.key]) {
          cellMap[day.key] = {};
        }
        cellMap[day.key][slot.id] = { td, button, content };

        button.addEventListener("click", () => openEditor(day.key, slot.id));
      });

      tbody.appendChild(row);
    });

    table.appendChild(tbody);
    dom.weekGrid.innerHTML = "";
    dom.weekGrid.appendChild(table);
  }

  function populateDaySelects() {
    DAYS.forEach((day) => {
      const optFrom = document.createElement("option");
      optFrom.value = day.key;
      optFrom.textContent = day.label;
      dom.copyFromDay.appendChild(optFrom);

      const optTo = document.createElement("option");
      optTo.value = day.key;
      optTo.textContent = day.label;
      dom.copyToDay.appendChild(optTo);
    });

    dom.copyFromDay.value = "Mon";
    dom.copyToDay.value = "Tue";
  }

  function renderWeekCells() {
    DAYS.forEach((day) => {
      slots.forEach((slot) => {
        renderCell(day.key, slot.id);
      });
    });
  }

  function renderCell(dayKey, slotId) {
    const cell = cellMap[dayKey][slotId];
    const slot = slotMap[slotId];
    const entry = getEntry(dayKey, slotId);
    const subject = entry && entry.subject ? entry.subject.trim() : "";
    const isClass = isClassSlot(slot);
    const isFree = isClass && !subject;

    cell.content.innerHTML = "";

    if (isClass) {
      const title = document.createElement("div");
      title.className = "cell-title";
      title.textContent = subject || "Free";

      const meta = document.createElement("div");
      meta.className = "cell-meta";
      meta.textContent = formatEntryMeta(entry);

      cell.content.appendChild(title);
      if (meta.textContent) {
        cell.content.appendChild(meta);
      }

      if (entry && entry.notes) {
        const notes = document.createElement("div");
        notes.className = "cell-notes";
        notes.textContent = entry.notes;
        cell.content.appendChild(notes);
      }
    } else {
      const title = document.createElement("div");
      title.className = "cell-title";
      title.textContent = slot.label;
      cell.content.appendChild(title);

      if (entry && entry.notes) {
        const notes = document.createElement("div");
        notes.className = "cell-notes";
        notes.textContent = entry.notes;
        cell.content.appendChild(notes);
      } else {
        const notes = document.createElement("div");
        notes.className = "cell-meta";
        notes.textContent = "Fixed time";
        cell.content.appendChild(notes);
      }
    }

    if (subject) {
      cell.button.style.setProperty("--subject-color", getSubjectColor(subject));
    } else {
      cell.button.style.setProperty("--subject-color", "var(--border)");
    }

    cell.td.classList.toggle("is-free", isFree);
    applyFiltersToCell(dayKey, slotId);
  }

  function renderTodayView() {
    dom.todayTimeline.innerHTML = "";
    live.todayItems = {};
    const now = new Date();
    const dayKey = getDayKey(now);

    if (!dayKey) {
      dom.todaySubtitle.textContent = "Weekend";
      const item = document.createElement("li");
      item.className = "timeline-item";
      const message = document.createElement("div");
      message.className = "timeline-card";
      message.textContent = "No school today.";
      item.appendChild(message);
      dom.todayTimeline.appendChild(item);
      return;
    }

    dom.todaySubtitle.textContent = now.toLocaleDateString(undefined, {
      weekday: "long",
      month: "short",
      day: "numeric"
    });

    const filterText = state.preferences.filterText.trim().toLowerCase();
    slots.forEach((slot) => {
      const entry = getEntry(dayKey, slot.id);
      const subject = entry && entry.subject ? entry.subject.trim() : "";
      const isClass = isClassSlot(slot);
      const isFree = isClass && !subject;
      const matches = filterText ? entryMatchesFilter(entry, filterText) : true;

      if (state.preferences.hideNonMatches && filterText && !matches) {
        return;
      }

      if (state.preferences.hideFree && isFree) {
        return;
      }

      const item = document.createElement("li");
      item.className = "timeline-item";
      item.dataset.slotId = slot.id;

      const card = document.createElement("button");
      card.type = "button";
      card.className = "timeline-card";
      card.dataset.day = dayKey;
      card.dataset.slot = slot.id;
      card.setAttribute("aria-label", `Edit ${slot.label} for ${dayKey}`);

      const main = document.createElement("div");
      main.className = "timeline-main";

      const title = document.createElement("div");
      title.className = "timeline-title";
      title.textContent = isClass ? (subject || "Free period") : slot.label;

      const time = document.createElement("div");
      time.className = "timeline-time";
      time.textContent = formatTimeRange(slot);

      const meta = document.createElement("div");
      meta.className = "timeline-meta";
      meta.textContent = isClass ? formatEntryMeta(entry) : "Fixed time";

      main.appendChild(title);
      main.appendChild(time);
      if (meta.textContent) {
        main.appendChild(meta);
      }

      if (entry && entry.notes) {
        const notes = document.createElement("div");
        notes.className = "timeline-notes";
        notes.textContent = entry.notes;
        main.appendChild(notes);
      }

      const badge = document.createElement("div");
      badge.className = "timeline-badge";
      badge.textContent = "";
      main.appendChild(badge);

      card.appendChild(main);
      item.appendChild(card);
      dom.todayTimeline.appendChild(item);

      if (subject) {
        card.style.setProperty("--subject-color", getSubjectColor(subject));
      } else if (isClass) {
        card.style.setProperty("--subject-color", "var(--border)");
      }

      card.addEventListener("click", () => openEditor(dayKey, slot.id));

      live.todayItems[slot.id] = { item, card, badge };
    });
  }

  function updateClockAndStatus() {
    const now = new Date();
    updateClockDisplay(now);
    updateLiveStatus(now);
  }

  function updateClockDisplay(now) {
    dom.clockTime.textContent = now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
    dom.clockDate.textContent = now.toLocaleDateString(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric"
    });
  }

  function updateLiveStatus(now) {
    const dayKey = getDayKey(now);
    if (dayKey !== live.currentDayKey) {
      live.currentDayKey = dayKey;
      highlightTodayColumn(dayKey);
      renderTodayView();
    }

    const status = getStatus(now);
    updateNowCard(status, dayKey);
    updateNextCard(status, dayKey, now);
    updateWeekHighlight(status, dayKey);
    updateTodayHighlight(status, dayKey, now);
  }

  function updateNowCard(status, dayKey) {
    if (status.state === "weekend") {
      dom.nowBadge.textContent = "Weekend";
      dom.nowTitle.textContent = "No school today";
      dom.nowMeta.textContent = "Recharge and rest.";
      dom.nowCountdown.textContent = "";
      dom.nowProgress.style.width = "0%";
      dom.nowProgressTrack.setAttribute("aria-valuenow", "0");
      return;
    }

    if (status.state === "before") {
      dom.nowBadge.textContent = "Before school";
      dom.nowTitle.textContent = "School starts soon";
      dom.nowMeta.textContent = `First slot: ${formatTimeRange(slots[0])}`;
      dom.nowCountdown.textContent = `Starts in ${formatCountdown(status.minutesToNext * 60)}`;
      dom.nowProgress.style.width = "0%";
      dom.nowProgressTrack.setAttribute("aria-valuenow", "0");
      return;
    }

    if (status.state === "after") {
      dom.nowBadge.textContent = "After school";
      dom.nowTitle.textContent = "All done for today";
      dom.nowMeta.textContent = `Last bell: ${formatTime(slots[slots.length - 1].end)}`;
      dom.nowCountdown.textContent = "";
      dom.nowProgress.style.width = "0%";
      dom.nowProgressTrack.setAttribute("aria-valuenow", "0");
      return;
    }

    const slot = status.slot;
    const entry = dayKey ? getEntry(dayKey, slot.id) : null;
    const subject = entry && entry.subject ? entry.subject.trim() : "";
    const isClass = isClassSlot(slot);
    const badgeLabel =
      slot.type === "break"
        ? "Break"
        : slot.type === "lunch"
          ? "Lunch"
          : slot.type === "tutor"
            ? "Tutor"
            : "Class";
    dom.nowBadge.textContent = badgeLabel;

    dom.nowTitle.textContent = isClass ? (subject || "Free period") : slot.label;
    const metaParts = [slot.label, formatTimeRange(slot)];
    const detail = formatEntryMeta(entry);
    if (detail) {
      metaParts.push(detail);
    }
    dom.nowMeta.textContent = metaParts.join(" | ");
    dom.nowCountdown.textContent = `Ends in ${formatCountdown(status.minutesRemaining * 60)}`;
    const percent = Math.max(0, Math.min(1, status.progress)) * 100;
    dom.nowProgress.style.width = `${percent}%`;
    dom.nowProgressTrack.setAttribute("aria-valuenow", Math.round(percent).toString());
  }

  function updateNextCard(status, dayKey, now) {
    if (!dayKey || status.state === "weekend") {
      dom.nextBadge.textContent = "Closed";
      dom.nextTitle.textContent = "No school today";
      dom.nextMeta.textContent = "";
      dom.nextCountdown.textContent = "";
      return;
    }

    const minutesNow = getMinutesNow(now);
    const nextSlot = getNextClassSlot(minutesNow);
    if (!nextSlot) {
      dom.nextBadge.textContent = "Done";
      dom.nextTitle.textContent = "All classes finished";
      dom.nextMeta.textContent = "";
      dom.nextCountdown.textContent = "";
      return;
    }

    const entry = getEntry(dayKey, nextSlot.id);
    const subject = entry && entry.subject ? entry.subject.trim() : "";
    dom.nextBadge.textContent = "Next up";
    dom.nextTitle.textContent = subject || "Free period";
    const metaParts = [nextSlot.label, formatTimeRange(nextSlot)];
    const detail = formatEntryMeta(entry);
    if (detail) {
      metaParts.push(detail);
    }
    dom.nextMeta.textContent = metaParts.join(" | ");
    dom.nextCountdown.textContent = `Starts in ${formatCountdown((nextSlot.start - minutesNow) * 60)}`;
  }

  function updateWeekHighlight(status, dayKey) {
    if (live.currentSlotId && rowMap[live.currentSlotId]) {
      rowMap[live.currentSlotId].classList.remove("is-current");
    }

    if (live.currentCell) {
      live.currentCell.classList.remove("is-progress");
      live.currentCell.style.removeProperty("--progress");
    }

    if (status.state === "in" && dayKey && rowMap[status.slot.id]) {
      rowMap[status.slot.id].classList.add("is-current");
      const cell = cellMap[dayKey][status.slot.id].button;
      cell.classList.add("is-progress");
      cell.style.setProperty("--progress", status.progress.toFixed(3));
      live.currentCell = cell;
      live.currentSlotId = status.slot.id;
    } else {
      live.currentCell = null;
      live.currentSlotId = null;
    }
  }

  function updateTodayHighlight(status, dayKey, now) {
    Object.values(live.todayItems).forEach((item) => {
      item.item.classList.remove("is-current", "is-next");
      item.card.style.removeProperty("--progress");
      item.badge.textContent = "";
    });

    if (!dayKey || status.state === "weekend") {
      return;
    }

    const minutesNow = getMinutesNow(now);
    const nextSlot = getNextSlot(minutesNow);

    if (status.state === "in" && live.todayItems[status.slot.id]) {
      const current = live.todayItems[status.slot.id];
      current.item.classList.add("is-current");
      current.card.style.setProperty("--progress", status.progress.toFixed(3));
      current.badge.textContent = `Now - ${formatCountdown(status.minutesRemaining * 60)} left`;
    }

    if (nextSlot && live.todayItems[nextSlot.id]) {
      const next = live.todayItems[nextSlot.id];
      next.item.classList.add("is-next");
      const seconds = (nextSlot.start - minutesNow) * 60;
      next.badge.textContent = `Next in ${formatCountdown(seconds)}`;
    }
  }

  function highlightTodayColumn(dayKey) {
    document.querySelectorAll("[data-day-col]").forEach((el) => {
      el.classList.remove("is-today");
    });
    if (!dayKey) {
      return;
    }
    document.querySelectorAll(`[data-day-col="${dayKey}"]`).forEach((el) => {
      el.classList.add("is-today");
    });
  }

  function attachListeners() {
    dom.filterInput.addEventListener("input", (event) => {
      state.preferences.filterText = event.target.value;
      saveState();
      applyFilters();
    });

    dom.hideNonMatches.addEventListener("change", (event) => {
      state.preferences.hideNonMatches = event.target.checked;
      saveState();
      applyFilters();
    });

    dom.hideFree.addEventListener("change", (event) => {
      state.preferences.hideFree = event.target.checked;
      saveState();
      applyFilters();
    });

    dom.weekViewBtn.addEventListener("click", () => setActiveView("week"));
    dom.todayViewBtn.addEventListener("click", () => setActiveView("today"));
    dom.tabWeek.addEventListener("click", () => setActiveView("week"));
    dom.tabToday.addEventListener("click", () => setActiveView("today"));

    dom.printBtn.addEventListener("click", () => window.print());

    dom.resetBtn.addEventListener("click", () => {
      const confirmed = window.confirm("Reset timetable to defaults?");
      if (!confirmed) {
        return;
      }
      state = deepClone(defaultState);
      saveState();
      renderWeekCells();
      renderTodayView();
      applyPreferences();
      applyTheme();
      applyExamMode();
      updateClockAndStatus();
    });

    dom.copyDayBtn.addEventListener("click", duplicateDay);

    dom.exportBtn.addEventListener("click", exportData);
    dom.importFile.addEventListener("change", handleImport);

    dom.themeToggle.addEventListener("click", cycleThemePreference);
    dom.themeRadios.forEach((radio) => {
      radio.addEventListener("change", (event) => {
        state.preferences.theme = event.target.value;
        saveState();
        applyTheme();
        updateThemeControls();
      });
    });

    dom.examToggle.addEventListener("click", toggleExamMode);
    dom.examToggleAlt.addEventListener("change", (event) => {
      state.preferences.examMode = event.target.checked;
      saveState();
      applyExamMode();
    });

    dom.duplicateOpen.addEventListener("click", () => {
      dom.copyFromDay.focus();
    });

    dom.editorClose.addEventListener("click", closeEditor);
    dom.editorCancel.addEventListener("click", closeEditor);
    dom.editorDialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      closeEditor();
    });

    dom.editorForm.addEventListener("submit", handleEditorSave);
    dom.clearSlotBtn.addEventListener("click", clearEditorFields);
    dom.editSubject.addEventListener("input", updateEditorColorControls);
    dom.editColorToggle.addEventListener("change", updateEditorColorControls);
    dom.resetColorBtn.addEventListener("click", resetSubjectColor);

    dom.installBtn.addEventListener("click", async () => {
      if (!deferredInstallPrompt) {
        return;
      }
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      dom.installCard.classList.add("hidden");
    });

    dom.dismissInstall.addEventListener("click", () => {
      dom.installCard.classList.add("hidden");
      deferredInstallPrompt = null;
    });

    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      deferredInstallPrompt = event;
      dom.installCard.classList.remove("hidden");
    });

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const mediaHandler = () => {
      if (state.preferences.theme === "system") {
        applyTheme();
        updateThemeControls();
      }
    };
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener("change", mediaHandler);
    } else if (mediaQuery.addListener) {
      mediaQuery.addListener(mediaHandler);
    }

    // Bell alerts toggle
    if (dom.bellAlertToggle) {
      dom.bellAlertToggle.checked = state.preferences.bellAlerts;
      dom.bellAlertToggle.addEventListener("change", (event) => {
        state.preferences.bellAlerts = event.target.checked;
        saveState();
        if (event.target.checked) {
          requestNotificationPermission();
        }
      });
    }

    // ICS Export
    if (dom.exportIcsBtn) {
      dom.exportIcsBtn.addEventListener("click", exportIcs);
    }

    // Update toast handlers
    if (dom.updateRefresh) {
      dom.updateRefresh.addEventListener("click", () => {
        window.location.reload();
      });
    }
    if (dom.updateDismiss) {
      dom.updateDismiss.addEventListener("click", hideUpdateToast);
    }

    // Modal focus trap
    dom.editorDialog.addEventListener("keydown", handleModalKeydown);
  }

  function applyFilters() {
    DAYS.forEach((day) => {
      slots.forEach((slot) => {
        applyFiltersToCell(day.key, slot.id);
      });
    });
    renderTodayView();
  }

  function applyFiltersToCell(dayKey, slotId) {
    const cell = cellMap[dayKey][slotId];
    const entry = getEntry(dayKey, slotId);
    const slot = slotMap[slotId];
    const subject = entry && entry.subject ? entry.subject.trim() : "";
    const isClass = isClassSlot(slot);
    const isFree = isClass && !subject;
    const filterText = state.preferences.filterText.trim().toLowerCase();
    const matches = filterText ? entryMatchesFilter(entry, filterText) : true;

    cell.td.classList.toggle("is-filtered", filterText && !matches);
    cell.td.classList.toggle(
      "is-hidden",
      filterText && state.preferences.hideNonMatches && !matches
    );
    cell.td.classList.toggle("is-hidden-free", state.preferences.hideFree && isFree);
  }

  function updateThemeControls() {
    const pref = state.preferences.theme;
    dom.themeToggle.textContent = `Theme: ${capitalize(pref)}`;
    dom.themeRadios.forEach((radio) => {
      radio.checked = radio.value === pref;
    });
  }

  function cycleThemePreference() {
    const order = ["system", "light", "dark"];
    const idx = order.indexOf(state.preferences.theme);
    const next = order[(idx + 1) % order.length];
    state.preferences.theme = next;
    saveState();
    applyTheme();
    updateThemeControls();
  }

  function applyTheme() {
    const pref = state.preferences.theme;
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const theme = pref === "system" ? (prefersDark ? "dark" : "light") : pref;
    document.body.setAttribute("data-theme", theme);
    const metaTheme = document.querySelector("meta[name='theme-color']");
    if (metaTheme) {
      metaTheme.setAttribute("content", theme === "dark" ? "#1c1914" : "#2a9d8f");
    }
  }

  function applyPreferences() {
    dom.filterInput.value = state.preferences.filterText;
    dom.hideNonMatches.checked = state.preferences.hideNonMatches;
    dom.hideFree.checked = state.preferences.hideFree;
    dom.examToggleAlt.checked = state.preferences.examMode;
    dom.examToggle.setAttribute("aria-pressed", state.preferences.examMode ? "true" : "false");
  }

  function toggleExamMode() {
    state.preferences.examMode = !state.preferences.examMode;
    saveState();
    applyExamMode();
  }

  function applyExamMode() {
    document.body.classList.toggle("exam-mode", state.preferences.examMode);
    dom.examToggle.setAttribute("aria-pressed", state.preferences.examMode ? "true" : "false");
    dom.examToggleAlt.checked = state.preferences.examMode;
    if (state.preferences.examMode) {
      setActiveView("today");
    }
  }

  function setActiveView(view) {
    const isWeek = view === "week";
    dom.weekView.classList.toggle("active", isWeek);
    dom.todayView.classList.toggle("active", !isWeek);
    dom.tabWeek.setAttribute("aria-selected", isWeek ? "true" : "false");
    dom.tabToday.setAttribute("aria-selected", isWeek ? "false" : "true");
  }

  function openEditor(dayKey, slotId, triggerEl) {
    editorTriggerElement = triggerEl || document.activeElement;
    const slot = slotMap[slotId];
    const entry = getEntry(dayKey, slotId);
    const dayLabel = DAYS.find((d) => d.key === dayKey).label;

    dom.editorDialog.dataset.dayKey = dayKey;
    dom.editorDialog.dataset.slotId = slotId;
    dom.editorTitle.textContent = `${slot.label} - ${dayLabel}`;
    dom.editorSlotInfo.textContent = `${slot.label} ${formatTimeRange(slot)}`;

    const editable = slot.editable;
    dom.editSubject.value = editable && entry && entry.subject ? entry.subject : "";
    dom.editRoom.value = editable && entry && entry.room ? entry.room : "";
    dom.editTeacher.value = editable && entry && entry.teacher ? entry.teacher : "";
    dom.editNotes.value = entry && entry.notes ? entry.notes : "";
    dom.editSubject.disabled = !editable;
    dom.editRoom.disabled = !editable;
    dom.editTeacher.disabled = !editable;
    dom.clearSlotBtn.style.display = editable ? "inline-flex" : "none";

    if (!editable) {
      dom.editorHelp.textContent = "Breaks and lunch are fixed. Add notes only.";
    } else {
      dom.editorHelp.textContent = "";
    }

    const subject = dom.editSubject.value.trim();
    dom.editColorToggle.checked = subject ? Boolean(state.subjectColors[subject]) : false;
    dom.editColor.value = subject ? getSubjectColor(subject) : "#2a9d8f";
    updateEditorColorControls();

    if (dom.editorDialog.showModal) {
      dom.editorDialog.showModal();
    } else {
      dom.editorDialog.setAttribute("open", "true");
    }
    // Focus first enabled input
    requestAnimationFrame(() => {
      const firstInput = dom.editorDialog.querySelector('input:not(:disabled), textarea:not(:disabled)');
      if (firstInput) firstInput.focus();
    });
  }

  function closeEditor() {
    if (dom.editorDialog.close) {
      dom.editorDialog.close();
    } else {
      dom.editorDialog.removeAttribute("open");
    }
    // Restore focus to trigger element
    if (editorTriggerElement && typeof editorTriggerElement.focus === 'function') {
      editorTriggerElement.focus();
    }
    editorTriggerElement = null;
  }

  function handleEditorSave(event) {
    event.preventDefault();
    const dayKey = dom.editorDialog.dataset.dayKey;
    const slotId = dom.editorDialog.dataset.slotId;
    const slot = slotMap[slotId];
    const editable = slot.editable;

    const subject = dom.editSubject.value.trim();
    const room = dom.editRoom.value.trim();
    const teacher = dom.editTeacher.value.trim();
    const notes = dom.editNotes.value.trim();

    if (editable && !subject && (room || teacher || notes)) {
      dom.editorHelp.textContent = "Add a subject or clear the other fields.";
      return;
    }

    if (!editable && subject) {
      dom.editorHelp.textContent = "This slot is fixed. Remove the subject to continue.";
      return;
    }

    if (editable && subject === "" && dom.editColorToggle.checked) {
      dom.editorHelp.textContent = "Add a subject name before setting a custom color.";
      return;
    }

    let entry = null;
    if (editable) {
      if (subject || room || teacher || notes) {
        entry = { subject, room, teacher, notes };
      }
    } else if (notes) {
      entry = { notes };
    }

    setEntry(dayKey, slotId, entry);

    if (editable) {
      if (dom.editColorToggle.checked && subject) {
        state.subjectColors[subject] = dom.editColor.value;
      } else if (subject && state.subjectColors[subject] && !dom.editColorToggle.checked) {
        delete state.subjectColors[subject];
      }
    }

    saveState();
    renderCell(dayKey, slotId);
    if (dayKey === live.currentDayKey) {
      renderTodayView();
    }
    updateClockAndStatus();
    closeEditor();
  }

  function clearEditorFields() {
    dom.editSubject.value = "";
    dom.editRoom.value = "";
    dom.editTeacher.value = "";
    dom.editNotes.value = "";
    dom.editColorToggle.checked = false;
    updateEditorColorControls();
  }

  function updateEditorColorControls() {
    const subject = dom.editSubject.value.trim();
    const hasSubject = Boolean(subject);
    dom.editColorToggle.disabled = !hasSubject;
    dom.editColor.disabled = !hasSubject || !dom.editColorToggle.checked;
    dom.resetColorBtn.disabled = !hasSubject || !state.subjectColors[subject];
    if (!hasSubject) {
      dom.editColorToggle.checked = false;
      return;
    }
    if (!dom.editColorToggle.checked) {
      dom.editColor.value = getSubjectColor(subject);
    }
  }

  function resetSubjectColor() {
    const subject = dom.editSubject.value.trim();
    if (!subject) {
      return;
    }
    delete state.subjectColors[subject];
    dom.editColorToggle.checked = false;
    dom.editColor.value = getSubjectColor(subject);
    saveState();
    renderWeekCells();
    renderTodayView();
    updateEditorColorControls();
  }

  function duplicateDay() {
    const fromDay = dom.copyFromDay.value;
    if (dom.copyToAll.checked) {
      DAYS.forEach((day) => {
        if (day.key !== fromDay) {
          state.timetable[day.key] = deepClone(state.timetable[fromDay] || {});
        }
      });
    } else {
      const toDay = dom.copyToDay.value;
      if (fromDay === toDay) {
        dom.importStatus.textContent = "Choose two different days.";
        return;
      }
      state.timetable[toDay] = deepClone(state.timetable[fromDay] || {});
    }
    saveState();
    renderWeekCells();
    renderTodayView();
    dom.importStatus.textContent = "Day duplicated.";
  }

  function exportData() {
    const data = {
      version: state.version,
      timetable: state.timetable,
      subjectColors: state.subjectColors,
      preferences: state.preferences
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "timetable-pro.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function handleImport(event) {
    const file = event.target.files[0];
    if (!file) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        const validation = validateImport(data);
        if (!validation.valid) {
          dom.importStatus.textContent = validation.message;
          return;
        }
        state = mergeState(data);
        saveState();
        renderWeekCells();
        renderTodayView();
        applyPreferences();
        applyTheme();
        applyExamMode();
        updateThemeControls();
        dom.importStatus.textContent = "Import complete.";
      } catch (error) {
        dom.importStatus.textContent = "Invalid JSON file.";
      }
    };
    reader.readAsText(file);
    event.target.value = "";
  }

  function validateImport(data) {
    if (!data || typeof data !== "object") {
      return { valid: false, message: "Import file is not valid JSON." };
    }
    if (!data.timetable || typeof data.timetable !== "object") {
      return { valid: false, message: "Missing timetable data." };
    }
    for (const day of DAYS) {
      if (!Object.prototype.hasOwnProperty.call(data.timetable, day.key)) {
        return { valid: false, message: `Missing day: ${day.label}.` };
      }
      if (!data.timetable[day.key] || typeof data.timetable[day.key] !== "object") {
        return { valid: false, message: `${day.label} must be an object.` };
      }
    }
    if (data.subjectColors && typeof data.subjectColors !== "object") {
      return { valid: false, message: "Subject colors must be an object." };
    }
    if (data.preferences && typeof data.preferences !== "object") {
      return { valid: false, message: "Preferences must be an object." };
    }
    if (
      data.preferences &&
      data.preferences.theme &&
      !["system", "light", "dark"].includes(data.preferences.theme)
    ) {
      return { valid: false, message: "Theme preference must be system, light, or dark." };
    }
    return { valid: true, message: "OK" };
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;

    window.addEventListener('load', async () => {
      try {
        const registration = await navigator.serviceWorker.register('./sw.js');

        // Check for updates
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (!newWorker) return;

          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              // New SW installed, show update toast
              showUpdateToast();
            }
          });
        });

        // Listen for SW messages
        navigator.serviceWorker.addEventListener('message', (event) => {
          if (event.data && event.data.type === 'UPDATE_AVAILABLE') {
            showUpdateToast();
          }
        });
      } catch (error) {
        console.warn('SW registration failed:', error);
      }
    });
  }

  function loadState() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return deepClone(defaultState);
    }
    try {
      const data = JSON.parse(stored);
      return mergeState(data);
    } catch (error) {
      return deepClone(defaultState);
    }
  }

  function mergeState(data) {
    const base = deepClone(defaultState);
    const merged = {
      version: base.version,
      timetable: mergeTimetable(base.timetable, data.timetable),
      subjectColors: data.subjectColors && typeof data.subjectColors === "object" ? data.subjectColors : {},
      preferences: {
        ...base.preferences,
        ...(data.preferences || {})
      }
    };
    return merged;
  }

  function mergeTimetable(baseTimetable, incoming) {
    const result = {};
    DAYS.forEach((day) => {
      const baseDay = baseTimetable[day.key] || {};
      const incomingDay = incoming && typeof incoming[day.key] === "object" ? incoming[day.key] : {};
      result[day.key] = {};
      Object.keys(baseDay).forEach((slotId) => {
        if (Object.prototype.hasOwnProperty.call(incomingDay, slotId)) {
          result[day.key][slotId] = sanitizeEntry(incomingDay[slotId]);
        } else {
          result[day.key][slotId] = sanitizeEntry(baseDay[slotId]);
        }
      });
      Object.keys(incomingDay).forEach((slotId) => {
        if (!Object.prototype.hasOwnProperty.call(result[day.key], slotId) && slotMap[slotId]) {
          result[day.key][slotId] = sanitizeEntry(incomingDay[slotId]);
        }
      });
    });
    return result;
  }

  function sanitizeEntry(entry) {
    if (entry === null) {
      return null;
    }
    if (!entry || typeof entry !== "object") {
      return null;
    }
    return {
      subject: safeString(entry.subject),
      room: safeString(entry.room),
      teacher: safeString(entry.teacher),
      notes: safeString(entry.notes)
    };
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function setEntry(dayKey, slotId, entry) {
    if (!state.timetable[dayKey]) {
      state.timetable[dayKey] = {};
    }
    state.timetable[dayKey][slotId] = entry;
  }

  function getEntry(dayKey, slotId) {
    const day = state.timetable[dayKey];
    if (!day) {
      return null;
    }
    const entry = day[slotId];
    if (entry === null) {
      return null;
    }
    return entry || null;
  }

  function buildScheduleSlots() {
    let cursor = toMinutes(START_TIME);
    return SCHEDULE_DEF.map((slot, index) => {
      const start = cursor;
      const end = cursor + slot.minutes;
      cursor = end;
      return {
        ...slot,
        index,
        start,
        end
      };
    });
  }

  function toMinutes(time) {
    const parts = time.split(":").map((part) => Number(part));
    return parts[0] * 60 + parts[1];
  }

  function formatTime(minutes) {
    const hours = Math.floor(minutes / 60);
    const mins = Math.floor(minutes % 60);
    return `${pad(hours)}:${pad(mins)}`;
  }

  function formatTimeRange(slot) {
    return `${formatTime(slot.start)} - ${formatTime(slot.end)}`;
  }

  function pad(value) {
    return String(value).padStart(2, "0");
  }

  function getMinutesNow(date) {
    return date.getHours() * 60 + date.getMinutes() + date.getSeconds() / 60;
  }

  function getDayKey(date) {
    const day = date.getDay();
    if (day === 0 || day === 6) {
      return null;
    }
    return DAYS[day - 1].key;
  }

  function getStatus(now) {
    const dayKey = getDayKey(now);
    if (!dayKey) {
      return { state: "weekend" };
    }

    const minutes = getMinutesNow(now);
    const first = slots[0];
    const last = slots[slots.length - 1];

    if (minutes < first.start) {
      return { state: "before", minutesToNext: first.start - minutes, nextSlot: first };
    }

    if (minutes >= last.end) {
      return { state: "after" };
    }

    for (const slot of slots) {
      if (minutes >= slot.start && minutes < slot.end) {
        const progress = (minutes - slot.start) / (slot.end - slot.start);
        return {
          state: "in",
          slot,
          progress,
          minutesRemaining: slot.end - minutes
        };
      }
    }

    return { state: "between" };
  }

  function getNextClassSlot(minutes) {
    for (const slot of slots) {
      if (slot.start > minutes && isClassSlot(slot)) {
        return slot;
      }
    }
    return null;
  }

  function getNextSlot(minutes) {
    for (const slot of slots) {
      if (slot.start > minutes) {
        return slot;
      }
    }
    return null;
  }

  function isClassSlot(slot) {
    return slot.type === "class" || slot.type === "tutor";
  }

  function formatEntryMeta(entry) {
    if (!entry) {
      return "";
    }
    const parts = [];
    if (entry.room) {
      parts.push(`Room ${entry.room}`);
    }
    if (entry.teacher) {
      parts.push(entry.teacher);
    }
    return parts.join(" | ");
  }

  function formatCountdown(seconds) {
    const safeSeconds = Math.max(0, Math.floor(seconds));
    const hrs = Math.floor(safeSeconds / 3600);
    const mins = Math.floor((safeSeconds % 3600) / 60);
    const secs = safeSeconds % 60;
    if (hrs > 0) {
      return `${hrs}h ${pad(mins)}m`;
    }
    return `${mins}m ${pad(secs)}s`;
  }

  function entryMatchesFilter(entry, filterText) {
    if (!entry || !filterText) {
      return false;
    }
    const haystack = [entry.subject, entry.room, entry.teacher, entry.notes]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return haystack.includes(filterText);
  }

  function getSubjectColor(subject) {
    if (state.subjectColors[subject]) {
      return state.subjectColors[subject];
    }
    const hash = Array.from(subject).reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const hue = hash % 360;
    return hslToHex(hue, 55, 48);
  }

  function hslToHex(hue, saturation, lightness) {
    const s = saturation / 100;
    const l = lightness / 100;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
    const m = l - c / 2;
    let r = 0;
    let g = 0;
    let b = 0;

    if (hue >= 0 && hue < 60) {
      r = c;
      g = x;
    } else if (hue >= 60 && hue < 120) {
      r = x;
      g = c;
    } else if (hue >= 120 && hue < 180) {
      g = c;
      b = x;
    } else if (hue >= 180 && hue < 240) {
      g = x;
      b = c;
    } else if (hue >= 240 && hue < 300) {
      r = x;
      b = c;
    } else {
      r = c;
      b = x;
    }

    const toHex = (value) => {
      const hex = Math.round((value + m) * 255).toString(16).padStart(2, "0");
      return hex;
    };

    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  }

  function capitalize(value) {
    return value.charAt(0).toUpperCase() + value.slice(1);
  }

  function safeString(value) {
    if (typeof value !== "string") {
      return "";
    }
    return value.trim();
  }

  // Modal focus trap keyboard handler
  function handleModalKeydown(event) {
    if (!dom.editorDialog.open) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      closeEditor();
      return;
    }

    if (event.key === 'Tab') {
      const focusable = dom.editorDialog.querySelectorAll(
        'button:not(:disabled), input:not(:disabled), textarea:not(:disabled), select:not(:disabled), [tabindex]:not([tabindex="-1"])'
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  // ICS Calendar export
  function exportIcs() {
    const now = new Date();
    const dayKey = getDayKey(now);
    if (!dayKey) {
      alert('ICS export only works on school days.');
      return;
    }

    const icsLines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Timetable Pro//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH'
    ];

    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    slots.forEach(slot => {
      if (!isClassSlot(slot)) return;
      const entry = getEntry(dayKey, slot.id);
      if (!entry || !entry.subject) return;

      const startDate = new Date(today);
      startDate.setHours(Math.floor(slot.start / 60), slot.start % 60, 0, 0);
      const endDate = new Date(today);
      endDate.setHours(Math.floor(slot.end / 60), slot.end % 60, 0, 0);

      icsLines.push('BEGIN:VEVENT');
      icsLines.push(`DTSTART:${formatIcsDate(startDate)}`);
      icsLines.push(`DTEND:${formatIcsDate(endDate)}`);
      icsLines.push(`SUMMARY:${escapeIcs(entry.subject)}`);
      if (entry.room) icsLines.push(`LOCATION:${escapeIcs(entry.room)}`);
      const desc = [entry.teacher, entry.notes].filter(Boolean).join(' - ');
      if (desc) icsLines.push(`DESCRIPTION:${escapeIcs(desc)}`);
      icsLines.push(`UID:${Date.now()}-${slot.id}@timetablepro`);
      icsLines.push('END:VEVENT');
    });

    icsLines.push('END:VCALENDAR');

    const blob = new Blob([icsLines.join('\r\n')], { type: 'text/calendar' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `timetable-${dayKey.toLowerCase()}.ics`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function formatIcsDate(date) {
    const pad = n => String(n).padStart(2, '0');
    return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}T${pad(date.getHours())}${pad(date.getMinutes())}00`;
  }

  function escapeIcs(str) {
    return str.replace(/[\\;,]/g, c => '\\' + c).replace(/\n/g, '\\n');
  }

  // Bell alert notifications
  function requestNotificationPermission() {
    if (!('Notification' in window)) return;
    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }

  function checkBellAlert() {
    if (!state.preferences.bellAlerts) return;
    if (!('Notification' in window) || Notification.permission !== 'granted') return;

    const now = new Date();
    const dayKey = getDayKey(now);
    if (!dayKey) return;

    const currentMinute = now.getHours() * 60 + now.getMinutes();
    if (currentMinute === lastBellMinute) return;

    for (const slot of slots) {
      if (!isClassSlot(slot)) continue;
      if (slot.start === currentMinute) {
        const entry = getEntry(dayKey, slot.id);
        const title = entry && entry.subject ? entry.subject : slot.label;
        new Notification('Class Starting', {
          body: `${title} is starting now`,
          icon: 'icons/icon-192.svg',
          tag: 'bell-alert'
        });
        if (navigator.vibrate) navigator.vibrate(200);
        lastBellMinute = currentMinute;
        break;
      }
    }
  }

  // SW update toast
  function showUpdateToast() {
    if (dom.updateToast) {
      dom.updateToast.classList.remove('hidden');
      requestAnimationFrame(() => {
        dom.updateToast.classList.add('visible');
      });
    }
  }

  function hideUpdateToast() {
    if (dom.updateToast) {
      dom.updateToast.classList.remove('visible');
      setTimeout(() => {
        dom.updateToast.classList.add('hidden');
      }, 300);
    }
  }
})();

