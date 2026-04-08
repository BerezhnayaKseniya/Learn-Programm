"use strict";

const STORAGE_KEY = "lernprogramm-progress-v3";
const SETTINGS_KEY = "lernprogramm-settings-v2";
const PLAYER_RESULTS_KEY = "lernprogramm-player-results-v1";
const PLAYER_HISTORY_KEY = "lernprogramm-player-history-v1";

const TRANSLATIONS = window.TRANSLATIONS || {};

const QUIZ_DATA = window.QUIZ_DATA || {};

if (!Object.keys(QUIZ_DATA).length) {
  throw new Error("Question data not loaded. Check questions-data.js.");
}

const SERVER_CATEGORY_ID = "server";

class Storage {
  static load(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      console.error(error);
      return fallback;
    }
  }

  static save(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(error);
    }
  }
}

class ApiService {
  constructor(baseUrl) {
    const configuredBase = window.LERNPROGRAMM_CONFIG && window.LERNPROGRAMM_CONFIG.apiBaseUrl;
    const localNodeBase = "http://127.0.0.1:3000/api";
    const sameOriginBase = `${window.location.origin}/api`;

    this.baseUrls = [
      baseUrl,
      configuredBase,
      localNodeBase,
      sameOriginBase
    ]
      .filter(Boolean)
      .map((value) => value.replace(/\/$/, ""))
      .filter((value, index, array) => array.indexOf(value) === index);
  }

  async requestJson(path, options = {}) {
    let lastError = null;

    for (const baseUrl of this.baseUrls) {
      try {
        const response = await fetch(`${baseUrl}${path}`, options);
        if (!response.ok) {
          let details = "";
          try {
            const payload = await response.json();
            details = payload.details || payload.error || "";
          } catch {
            details = "";
          }
          throw new Error(details || `Request failed with ${response.status} for ${baseUrl}${path}`);
        }
        return response.json();
      } catch (error) {
        lastError = error;
      }
    }

    throw lastError || new Error(`Request failed for ${path}`);
  }

  async fetchRemoteQuiz({ language, categoryId, limit = 10 }) {
    const url = new URL("/external-questions", "http://api.local");
    url.searchParams.set("language", language);
    url.searchParams.set("category", categoryId);
    url.searchParams.set("limit", String(limit));
    return this.requestJson(`${url.pathname}${url.search}`, {
      headers: { Accept: "application/json" }
    });
  }

  async solveRemoteQuiz({ quizId, answerIndexes }) {
    return this.requestJson(`/external-solve/${quizId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify(answerIndexes)
    });
  }

  async saveRecord(payload) {
    return this.requestJson("/records", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify(payload)
    });
  }

  async getLeaderboard({ language, categoryId }) {
    const url = new URL("/records", "http://api.local");
    if (language) {
      url.searchParams.set("language", language);
    }
    url.searchParams.set("category", categoryId);
    return this.requestJson(`${url.pathname}${url.search}`, {
      headers: { Accept: "application/json" }
    });
  }

  async getRecordHistory() {
    return this.requestJson("/records/history", {
      headers: { Accept: "application/json" }
    });
  }
}

class QuizModel {
  constructor(data, api) {
    this.data = data;
    this.api = api;
    this.settings = Storage.load(SETTINGS_KEY, { language: "de", theme: "system", serverMode: "online", preferredName: "" });
    this.stats = this.normalizeStats(Storage.load(STORAGE_KEY, {}));
    this.playerResults = this.normalizePlayerResults(Storage.load(PLAYER_RESULTS_KEY, {}));
    this.playerHistory = this.normalizePlayerHistory(Storage.load(PLAYER_HISTORY_KEY, []));
    this.currentCategory = null;
    this.currentCategoryMeta = null;
    this.questions = [];
    this.index = 0;
    this.correct = 0;
    this.wrong = 0;
    this.answered = false;
    this.lastSummary = null;
  }

  get language() {
    return this.settings.language;
  }

  get theme() {
    return this.settings.theme;
  }

  get preferredName() {
    return this.settings.preferredName || "";
  }

  get serverMode() {
    return this.settings.serverMode || "online";
  }

  isServerEnabled() {
    return this.serverMode === "online" && navigator.onLine;
  }

  setLanguage(language) {
    this.settings.language = language;
    Storage.save(SETTINGS_KEY, this.settings);
  }

  setTheme(theme) {
    this.settings.theme = theme;
    Storage.save(SETTINGS_KEY, this.settings);
  }

  setServerMode(serverMode) {
    this.settings.serverMode = serverMode;
    Storage.save(SETTINGS_KEY, this.settings);
  }

  setPreferredName(name) {
    this.settings.preferredName = name.trim();
    Storage.save(SETTINGS_KEY, this.settings);
  }

  clearPreferredName() {
    this.settings.preferredName = "";
    Storage.save(SETTINGS_KEY, this.settings);
  }

  getTexts() {
    return TRANSLATIONS[this.language];
  }

  getCategories() {
    const musicCategories = new Set(["notes", "chords"]);
    const playerName = this.preferredName ? this.preferredName.toLowerCase() : "";
    const categoryItems = Object.entries(this.data[this.language])
      .map(([id, category]) => {
        const categoryStats = playerName
          ? this.getPlayerCategoryStats(playerName, id)
          : { attempts: 0, best: 0, average: 0 };
        return {
          id,
          title: category.title,
          description: category.description,
          best: categoryStats.best,
          average: categoryStats.average,
          attempts: categoryStats.attempts
        };
      })
      .concat({
        id: SERVER_CATEGORY_ID,
        title: this.getTexts().serverCategoryTitle,
        description: this.getTexts().serverCategoryDescription,
        best: playerName ? this.getPlayerCategoryStats(playerName, SERVER_CATEGORY_ID).best : 0,
        average: playerName ? this.getPlayerCategoryStats(playerName, SERVER_CATEGORY_ID).average : 0,
        attempts: playerName ? this.getPlayerCategoryStats(playerName, SERVER_CATEGORY_ID).attempts : 0,
        disabled: !this.isServerEnabled()
      })
      .sort((left, right) => {
        const leftIsMusic = musicCategories.has(left.id);
        const rightIsMusic = musicCategories.has(right.id);

        if (leftIsMusic !== rightIsMusic) {
          return leftIsMusic ? 1 : -1;
        }

        return 0;
      });

    return categoryItems;
  }

  getPlayerProgressSummary() {
    if (!this.preferredName) {
      const emptyItems = this.getCategories()
        .filter((category) => category.id !== SERVER_CATEGORY_ID || this.isServerEnabled())
        .map((category) => ({
          ...category,
          best: 0,
          average: 0,
          attempts: 0
        }));

      return {
        playerName: this.getTexts().guestPlayer,
        completedCount: 0,
        bestCategoryName: "-",
        totalAttempts: 0,
        items: emptyItems
      };
    }

    const playerName = this.preferredName.toLowerCase();
    const categories = this.getCategories()
      .filter((category) => category.id !== SERVER_CATEGORY_ID || this.isServerEnabled())
      .map((category) => {
        const playerStats = this.getPlayerCategoryStats(playerName, category.id);
        return {
          ...category,
          best: playerStats.best,
          average: playerStats.average,
          attempts: playerStats.attempts
        };
      });
    const completed = categories.filter((category) => category.attempts > 0);
    const bestCategory = completed.slice().sort((left, right) => right.best - left.best || right.average - left.average)[0] || null;
    const totalAttempts = completed.reduce((sum, category) => sum + category.attempts, 0);

    return {
      playerName: this.preferredName || this.getTexts().guestPlayer,
      completedCount: completed.length,
      bestCategoryName: bestCategory ? bestCategory.title : "-",
      totalAttempts,
      items: categories
    };
  }

  getPlayerCategoryStats(playerName, categoryId) {
    const entries = this.playerHistory.filter((entry) =>
      String(entry.name || "").trim().toLowerCase() === playerName &&
      entry.categoryId === categoryId
    );

    if (entries.length === 0) {
      return { attempts: 0, best: 0, average: 0 };
    }

    const totalAccuracy = entries.reduce((sum, entry) => sum + Number(entry.accuracy || 0), 0);
    return {
      attempts: entries.length,
      best: Math.max(...entries.map((entry) => Number(entry.accuracy || 0))),
      average: Math.round(totalAccuracy / entries.length)
    };
  }

  getCategoryStats(categoryId) {
    const categoryStats = this.stats[categoryId] || { attempts: 0, best: 0, totalAccuracy: 0 };
    return {
      attempts: categoryStats.attempts,
      best: categoryStats.best,
      average: categoryStats.attempts === 0 ? 0 : Math.round(categoryStats.totalAccuracy / categoryStats.attempts)
    };
  }

  getCombinedCategoryStats(categoryId) {
    return this.getCategoryStats(categoryId);
  }

  prepareQuestionSet(categoryId, categoryTitle, questions) {
    this.currentCategory = categoryId;
    this.currentCategoryMeta = { title: categoryTitle };
    this.questions = this.shuffle(questions).slice(0, 10).map((question) => ({
      ...question,
      options: this.shuffle(question.answers.map((answer, index) => ({
        text: answer,
        correct: categoryId === SERVER_CATEGORY_ID ? false : index === 0,
        originIndex: index
      })))
    }));
    this.index = 0;
    this.correct = 0;
    this.wrong = 0;
    this.answered = false;
    this.lastSummary = null;
  }

  normalizeStats(rawStats) {
    const categoryIds = new Set([
      ...Object.keys(this.data.de || {}),
      ...Object.keys(this.data.en || {}),
      ...Object.keys(this.data.ru || {}),
      SERVER_CATEGORY_ID
    ]);
    const looksGlobal = Object.keys(rawStats || {}).some((key) => categoryIds.has(key));
    if (looksGlobal) {
      return rawStats || {};
    }

    const normalized = {};
    Object.values(rawStats || {}).forEach((languageStats) => {
      Object.entries(languageStats || {}).forEach(([categoryId, categoryStats]) => {
        const target = normalized[categoryId] || { attempts: 0, best: 0, totalAccuracy: 0 };
        target.attempts += Number(categoryStats.attempts || 0);
        target.best = Math.max(target.best, Number(categoryStats.best || 0));
        target.totalAccuracy += Number(categoryStats.totalAccuracy || 0);
        normalized[categoryId] = target;
      });
    });

    Storage.save(STORAGE_KEY, normalized);
    return normalized;
  }

  normalizePlayerResults(rawResults) {
    const categoryIds = new Set([
      ...Object.keys(this.data.de || {}),
      ...Object.keys(this.data.en || {}),
      ...Object.keys(this.data.ru || {}),
      SERVER_CATEGORY_ID
    ]);
    const looksGlobal = Object.keys(rawResults || {}).some((key) => categoryIds.has(key));
    if (looksGlobal) {
      return rawResults || {};
    }

    const normalized = {};
    Object.values(rawResults || {}).forEach((languageResults) => {
      Object.entries(languageResults || {}).forEach(([categoryId, entries]) => {
        normalized[categoryId] = (normalized[categoryId] || []).concat(entries || []);
      });
    });

    Object.keys(normalized).forEach((categoryId) => {
      normalized[categoryId] = normalized[categoryId]
        .sort((left, right) =>
          (right.accuracy || 0) - (left.accuracy || 0) ||
          (right.correct || 0) - (left.correct || 0) ||
          new Date(right.timestamp || 0) - new Date(left.timestamp || 0)
        )
        .slice(0, 10);
    });

    Storage.save(PLAYER_RESULTS_KEY, normalized);
    return normalized;
  }

  normalizePlayerHistory(rawHistory) {
    if (Array.isArray(rawHistory)) {
      return rawHistory;
    }

    const migrated = [];
    Object.entries(this.playerResults || {}).forEach(([categoryId, entries]) => {
      (entries || []).forEach((entry) => {
        migrated.push({
          ...entry,
          categoryId,
          categoryTitle: entry.categoryTitle || categoryId
        });
      });
    });

    Storage.save(PLAYER_HISTORY_KEY, migrated);
    return migrated;
  }

  async startQuiz(categoryId) {
    if (categoryId === SERVER_CATEGORY_ID) {
      if (!this.isServerEnabled()) {
        throw new Error(this.getTexts().browserOfflineNotice);
      }
      const remoteQuiz = await this.api.fetchRemoteQuiz({
        language: this.language,
        categoryId,
        limit: 10
      });

      const remoteTitle = remoteQuiz.title || this.getTexts().serverCategoryTitle;
      const remoteQuestions = Array.isArray(remoteQuiz.questions) ? remoteQuiz.questions : [];
      if (remoteQuestions.length === 0) {
        throw new Error("Remote quiz returned no questions.");
      }

      this.prepareQuestionSet(categoryId, remoteTitle, remoteQuestions);
      return { title: remoteTitle };
    }

    const category = this.data[this.language][categoryId];
    if (!category) {
      return null;
    }

    this.prepareQuestionSet(categoryId, category.title, category.questions);
    return category;
  }

  shuffle(items) {
    const copy = items.slice();
    for (let index = copy.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
    }
    return copy;
  }

  getCurrentQuestion() {
    return this.questions[this.index] || null;
  }

  submitAnswer(optionIndex) {
    if (this.answered) {
      return null;
    }

    const question = this.getCurrentQuestion();
    if (!question) {
      return null;
    }

    this.answered = true;
    const selected = question.options[optionIndex];
    const correctOptionIndex = question.options.findIndex((option) => option.correct);
    const isCorrect = Boolean(selected && selected.correct);

    if (isCorrect) {
      this.correct += 1;
    } else {
      this.wrong += 1;
    }

    return {
      selectedIndex: optionIndex,
      correctIndex: correctOptionIndex,
      isCorrect
    };
  }

  nextQuestion() {
    if (this.index >= this.questions.length - 1) {
      return false;
    }
    this.index += 1;
    this.answered = false;
    return true;
  }

  isFinished() {
    return this.questions.length > 0 && this.answered && this.index === this.questions.length - 1;
  }

  getProgress() {
    if (this.questions.length === 0) {
      return 0;
    }
    const answeredCount = this.index + (this.answered ? 1 : 0);
    return Math.round((answeredCount / this.questions.length) * 100);
  }

  getCounter() {
    if (this.questions.length === 0) {
      return "0 / 0";
    }
    return `${this.index + 1} / ${this.questions.length}`;
  }

  finishQuiz() {
    const accuracy = this.correct + this.wrong === 0 ? 0 : Math.round((this.correct / (this.correct + this.wrong)) * 100);
    const categoryId = this.currentCategory;
    const categoryStats = this.stats[categoryId] || { attempts: 0, best: 0, totalAccuracy: 0 };

    categoryStats.attempts += 1;
    categoryStats.best = Math.max(categoryStats.best, accuracy);
    categoryStats.totalAccuracy += accuracy;

    this.stats[categoryId] = categoryStats;
    Storage.save(STORAGE_KEY, this.stats);

    this.lastSummary = {
      correct: this.correct,
      wrong: this.wrong,
      accuracy,
      best: categoryStats.best,
      attempts: categoryStats.attempts
    };
    return this.lastSummary;
  }

  getRanking() {
    return this.getCategories()
      .sort((left, right) => {
        if (right.best !== left.best) {
          return right.best - left.best;
        }
        return right.average - left.average;
      });
  }

  savePlayerResult(name) {
    const trimmedName = name.trim();
    if (!trimmedName || !this.currentCategory || !this.lastSummary) {
      return false;
    }
    this.setPreferredName(trimmedName);

    const categoryResults = this.playerResults[this.currentCategory] || [];
    const historyEntry = {
      name: trimmedName,
      categoryId: this.currentCategory,
      categoryTitle: this.currentCategoryMeta ? this.currentCategoryMeta.title : this.currentCategory,
      accuracy: this.lastSummary.accuracy,
      correct: this.lastSummary.correct,
      wrong: this.lastSummary.wrong,
      timestamp: new Date().toISOString()
    };
    categoryResults.push(historyEntry);

    categoryResults.sort((left, right) => right.accuracy - left.accuracy || right.correct - left.correct);
    this.playerResults[this.currentCategory] = categoryResults.slice(0, 10);
    Storage.save(PLAYER_RESULTS_KEY, this.playerResults);
    this.playerHistory.push(historyEntry);
    Storage.save(PLAYER_HISTORY_KEY, this.playerHistory);
    return true;
  }

  saveProfileName(name) {
    const trimmedName = name.trim();
    if (!trimmedName) {
      return false;
    }

    this.setPreferredName(trimmedName);
    return true;
  }

  logoutProfile() {
    this.clearPreferredName();
  }

  getPlayerLeaderboard() {
    if (!this.currentCategory) {
      return [];
    }

    return (this.playerResults[this.currentCategory] || []).slice(0, 10);
  }

  async submitRemoteAnswer(optionIndex) {
    if (this.answered) {
      return null;
    }

    const question = this.getCurrentQuestion();
    if (!question || !question.id) {
      return null;
    }

    this.answered = true;
    const selected = question.options[optionIndex];
    const selectedOriginIndex = selected ? selected.originIndex : optionIndex;
    const solveResult = await this.api.solveRemoteQuiz({
      quizId: question.id,
      answerIndexes: [selectedOriginIndex]
    });

    const isCorrect = Boolean(solveResult && solveResult.success);
    let correctOptionIndex = -1;

    if (Array.isArray(solveResult.feedback) && solveResult.feedback.length === question.options.length) {
      correctOptionIndex = solveResult.feedback.findIndex((value) => value === "success");
    } else if (Array.isArray(solveResult.correctIndexes)) {
      const originCorrectIndex = solveResult.correctIndexes[0];
      correctOptionIndex = question.options.findIndex((option) => option.originIndex === originCorrectIndex);
    } else if (Number.isInteger(solveResult.correctIndex)) {
      correctOptionIndex = question.options.findIndex((option) => option.originIndex === solveResult.correctIndex);
    } else if (isCorrect) {
      correctOptionIndex = optionIndex;
    }

    if (isCorrect) {
      this.correct += 1;
    } else {
      this.wrong += 1;
    }

    return {
      selectedIndex: optionIndex,
      correctIndex: correctOptionIndex,
      isCorrect
    };
  }

  async saveServerResult(name) {
    if (!this.lastSummary || !this.currentCategory) {
      return null;
    }

    return this.api.saveRecord({
      name: name.trim(),
      language: this.language,
      categoryId: this.currentCategory,
      categoryTitle: this.currentCategoryMeta ? this.currentCategoryMeta.title : this.currentCategory,
      accuracy: this.lastSummary.accuracy,
      correct: this.lastSummary.correct,
      wrong: this.lastSummary.wrong
    });
  }

  async getServerLeaderboard() {
    if (!this.currentCategory) {
      return { entries: [] };
    }

    return this.api.getLeaderboard({
      categoryId: this.currentCategory
    });
  }

  getLocalRecordHistory() {
    return this.playerHistory
      .slice()
      .sort((left, right) => new Date(right.timestamp || 0) - new Date(left.timestamp || 0));
  }
}

class QuizView {
  constructor() {
    this.elements = {
      installButton: document.getElementById("installButton"),
      navHomeButton: document.getElementById("navHomeButton"),
      navStatsButton: document.getElementById("navStatsButton"),
      navContactsButton: document.getElementById("navContactsButton"),
      languageSelect: document.getElementById("languageSelect"),
      themeSelect: document.getElementById("themeSelect"),
      themeStatus: document.getElementById("themeStatus"),
      serverStatus: document.getElementById("serverStatus"),
      serverModeBadge: document.getElementById("serverModeBadge"),
      serverModeToggle: document.getElementById("serverModeToggle"),
      profileNameInput: document.getElementById("profileNameInput"),
      saveProfileButton: document.getElementById("saveProfileButton"),
      logoutButton: document.getElementById("logoutButton"),
      profileStatus: document.getElementById("profileStatus"),
      sidebarPlayerName: document.getElementById("sidebarPlayerName"),
      statsPlayerName: document.getElementById("statsPlayerName"),
      completedCategoriesCount: document.getElementById("completedCategoriesCount"),
      bestCategoryName: document.getElementById("bestCategoryName"),
      sidebarProgressList: document.getElementById("sidebarProgressList"),
      statsTableBody: document.getElementById("statsTableBody"),
      statsTableEmpty: document.getElementById("statsTableEmpty"),
      statsCategoryFilter: document.getElementById("statsCategoryFilter"),
      statsScoreSortButton: document.getElementById("statsScoreSortButton"),
      statsDateSortButton: document.getElementById("statsDateSortButton"),
      categoryGrid: document.getElementById("categoryGrid"),
      categoryScreen: document.getElementById("categoryScreen"),
      quizScreen: document.getElementById("quizScreen"),
      resultScreen: document.getElementById("resultScreen"),
      statsScreen: document.getElementById("statsScreen"),
      contactsScreen: document.getElementById("contactsScreen"),
      activeCategoryPill: document.getElementById("activeCategoryPill"),
      resultCategoryPill: document.getElementById("resultCategoryPill"),
      questionCounter: document.getElementById("questionCounter"),
      correctCount: document.getElementById("correctCount"),
      wrongCount: document.getElementById("wrongCount"),
      progressText: document.getElementById("progressText"),
      progressFill: document.getElementById("progressFill"),
      progressBar: document.querySelector(".progressbar"),
      quizTitle: document.getElementById("quiz-title"),
      formulaContainer: document.getElementById("formulaContainer"),
      notesContainer: document.getElementById("notesContainer"),
      answersContainer: document.getElementById("answersContainer"),
      resultCorrect: document.getElementById("resultCorrect"),
      resultWrong: document.getElementById("resultWrong"),
      resultAccuracy: document.getElementById("resultAccuracy"),
      resultBest: document.getElementById("resultBest"),
      resultRounds: document.getElementById("resultRounds"),
      rankingList: document.getElementById("rankingList"),
        playerLeaderboardList: document.getElementById("playerLeaderboardList"),
      resultSavePanel: document.getElementById("resultSavePanel"),
      playerNameInput: document.getElementById("playerNameInput"),
      saveResultButton: document.getElementById("saveResultButton"),
      saveStatus: document.getElementById("saveStatus"),
      nameModal: document.getElementById("nameModal"),
      modalNameInput: document.getElementById("modalNameInput"),
      modalNameStatus: document.getElementById("modalNameStatus"),
      modalSaveButton: document.getElementById("modalSaveButton"),
      modalCancelButton: document.getElementById("modalCancelButton"),
      retryQuizButton: document.getElementById("retryQuizButton"),
      chooseAnotherButton: document.getElementById("chooseAnotherButton"),
      backToCategoriesButton: document.getElementById("backToCategoriesButton"),
      i18nNodes: Array.from(document.querySelectorAll("[data-i18n]"))
    };
    this.currentQuestion = null;
  }

  translate(language) {
    const texts = TRANSLATIONS[language];
    document.documentElement.lang = language;
    this.elements.i18nNodes.forEach((node) => {
      const key = node.dataset.i18n;
      if (texts[key]) {
        node.textContent = texts[key];
      }
    });
    this.elements.languageSelect.value = language;
    this.elements.themeSelect.options[0].textContent = texts.systemTheme;
    this.elements.themeSelect.options[1].textContent = texts.lightTheme;
    this.elements.themeSelect.options[2].textContent = texts.darkTheme;
  }

  setTheme(theme, language) {
    this.elements.themeSelect.value = theme;
    if (theme === "system") {
      document.documentElement.removeAttribute("data-theme");
    } else {
      document.documentElement.setAttribute("data-theme", theme);
    }
    const texts = TRANSLATIONS[language];
    this.elements.themeStatus.textContent = theme === "system"
      ? texts.systemTheme
      : theme === "light"
        ? texts.lightTheme
        : texts.darkTheme;
  }

  showScreen(name) {
    [this.elements.categoryScreen, this.elements.quizScreen, this.elements.resultScreen, this.elements.statsScreen, this.elements.contactsScreen].forEach((screen) => {
      const isActive = screen.id === name;
      screen.classList.toggle("active", isActive);
      screen.hidden = !isActive;
    });
  }

  renderCategories(categories, texts, activeCategory) {
    this.elements.categoryGrid.innerHTML = categories.map((category) => `
      <button class="category-card${category.id === activeCategory ? " active" : ""}${category.disabled ? " disabled" : ""}" type="button" data-category="${category.id}" ${category.disabled ? "disabled" : ""}>
        <strong>${category.title}</strong>
        <p class="card-description">${category.description}</p>
        <p class="meta-text">${texts.bestLabel}: ${category.best}%</p>
        <p class="meta-text">${texts.averageLabel}: ${category.average}%</p>
        <p class="meta-text">${texts.attemptsLabel}: ${category.attempts}</p>
      </button>
    `).join("");
  }

  renderQuestion(question, meta, texts) {
    this.currentQuestion = question;
    this.elements.activeCategoryPill.textContent = meta.title;
    this.elements.quizTitle.textContent = question.prompt;
    this.renderSupport(question, texts);
    this.elements.answersContainer.innerHTML = "";
    question.options.forEach((option, index) => {
      const button = document.createElement("button");
      button.className = "answer-option";
      button.type = "button";
      button.dataset.index = String(index);
      button.textContent = option.text;
      this.elements.answersContainer.append(button);
    });
  }

  renderSupport(question, texts) {
    this.elements.formulaContainer.innerHTML = "";
    this.elements.notesContainer.innerHTML = "";
    this.elements.formulaContainer.hidden = true;
    this.elements.notesContainer.hidden = true;

    if (question.mode === "formula" && question.formula) {
      this.elements.formulaContainer.hidden = false;
      if (window.katex) {
        window.katex.render(question.formula, this.elements.formulaContainer, {
          throwOnError: false,
          displayMode: true
        });
      } else {
        this.elements.formulaContainer.textContent = question.formula;
      }
      return;
    }

    if (question.mode === "notes" && question.note) {
      this.elements.notesContainer.hidden = false;
      this.renderNotes(question.note, texts);
      return;
    }
  }

  renderNotes(noteConfig, texts) {
    const VF = window.Vex && window.Vex.Flow ? window.Vex.Flow : window.VexFlow;
    if (!VF) {
      this.renderSimpleNotation(noteConfig);
      return;
    }

    try {
      const width = Math.max(220, Math.min(this.elements.notesContainer.clientWidth - 8, 520));
      this.elements.notesContainer.innerHTML = "";

      const renderer = new VF.Renderer(this.elements.notesContainer, VF.Renderer.Backends.SVG);
      renderer.resize(width, 150);
      const context = renderer.getContext();
      const stave = new VF.Stave(10, 24, width - 20);
      stave.addClef(noteConfig.clef || "treble").addTimeSignature(noteConfig.time || "4/4");
      stave.setContext(context).draw();

      const noteGroups = noteConfig.stack
        ? [(noteConfig.notes || ["C/4"]).map((note) => note.toLowerCase())]
        : (noteConfig.notes || ["C/4"]).map((note) => [note.toLowerCase()]);

      const notes = noteGroups.map((group) => new VF.StaveNote({
        clef: noteConfig.clef || "treble",
        keys: group,
        duration: "q"
      }));

      const voice = new VF.Voice({
        num_beats: notes.length,
        beat_value: 4
      });

      voice.addTickables(notes);
      new VF.Formatter().joinVoices([voice]).format([voice], width - 80);
      voice.draw(context, stave);
    } catch (error) {
      console.error(error);
      this.renderSimpleNotation(noteConfig, texts.notesError);
    }
  }

  renderSimpleNotation(noteConfig, fallbackText = "") {
    const width = Math.max(220, Math.min(this.elements.notesContainer.clientWidth - 8, 520));
    const height = 160;
    const lineYs = [38, 54, 70, 86, 102];
    const noteX = width / 2;
    const noteMap = {
      "c/4": 110,
      "d/4": 102,
      "e/4": 94,
      "f/4": 86,
      "g/4": 78,
      "a/4": 70,
      "b/4": 62,
      "c/5": 54,
      "d/5": 46,
      "e/5": 38,
      "f/5": 30,
      "g/5": 22,
      "a/5": 14
    };

    const notes = (noteConfig.notes || ["C/4"]).map((note) => note.toLowerCase());
    const circles = notes.map((note, index) => {
      const y = noteMap[note] || 78;
      const x = noteConfig.stack ? noteX + (index % 2) * 10 - 5 : noteX + index * 26 - ((notes.length - 1) * 13);
      return `<ellipse cx="${x}" cy="${y}" rx="8" ry="6" fill="currentColor"></ellipse><line x1="${x + 7}" y1="${y}" x2="${x + 7}" y2="${y - 34}" stroke="currentColor" stroke-width="2"></line>`;
    }).join("");

    this.elements.notesContainer.innerHTML = `
      <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="notation">
        ${lineYs.map((y) => `<line x1="18" y1="${y}" x2="${width - 18}" y2="${y}" stroke="currentColor" stroke-width="1.5"></line>`).join("")}
        ${circles}
      </svg>
      ${fallbackText ? `<div class="meta-text">${fallbackText}</div>` : ""}
    `;
  }

  rerenderQuestion(texts) {
    if (this.currentQuestion) {
      this.renderSupport(this.currentQuestion, texts);
    }
  }

  updateProgress(counter, correct, wrong, progress) {
    this.elements.questionCounter.textContent = counter;
    this.elements.correctCount.textContent = String(correct);
    this.elements.wrongCount.textContent = String(wrong);
    this.elements.progressText.textContent = `${progress}%`;
    this.elements.progressFill.style.width = `${progress}%`;
    this.elements.progressBar.setAttribute("aria-valuenow", String(progress));
  }

  showAnswerFeedback(result) {
    Array.from(this.elements.answersContainer.querySelectorAll(".answer-option")).forEach((button, index) => {
      button.disabled = true;
      if (index === result.correctIndex) {
        button.classList.add("correct");
      }
      if (index === result.selectedIndex && !result.isCorrect) {
        button.classList.add("wrong");
      }
    });
  }

  renderResult(categoryTitle, summary, ranking, texts, options = {}) {
    const {
      showSavePanel = true,
      preferredName = "",
      statusText = ""
    } = options;

    this.elements.resultCategoryPill.textContent = categoryTitle;
    this.elements.resultCorrect.textContent = String(summary.correct);
    this.elements.resultWrong.textContent = String(summary.wrong);
    this.elements.resultAccuracy.textContent = `${summary.accuracy}%`;
    this.elements.resultBest.textContent = `${summary.best}%`;
    this.elements.resultRounds.textContent = `${texts.rankingRounds}: ${summary.attempts}`;
    this.elements.resultSavePanel.hidden = !showSavePanel;
    this.elements.playerNameInput.value = preferredName || "";
    this.elements.saveStatus.textContent = statusText;
    this.elements.rankingList.innerHTML = ranking.map((item) => `
      <li>
        <strong>${item.title}</strong>
        <div class="meta-text">${texts.bestLabel}: ${item.best}%</div>
        <div class="meta-text">${texts.averageLabel}: ${item.average}%</div>
        <div class="meta-text">${texts.attemptsLabel}: ${item.attempts}</div>
      </li>
    `).join("");
  }

  renderPlayerLeaderboard(entries, texts) {
    if (entries.length === 0) {
      this.elements.playerLeaderboardList.innerHTML = `<li>${texts.noPlayers || "No saved results yet."}</li>`;
      return;
    }

    this.elements.playerLeaderboardList.innerHTML = entries.map((entry) => `
      <li>
        <strong>${entry.name}</strong>
        <div class="meta-text">${entry.accuracy}%</div>
        <div class="meta-text">${entry.correct}/${entry.correct + entry.wrong}</div>
      </li>
    `).join("");
  }

  showSaveStatus(text) {
    this.elements.saveStatus.textContent = text;
  }

  showServerStatus(text = "") {
    this.elements.serverStatus.textContent = text;
  }

  setServerModeState(serverMode, isEnabled, texts, isBrowserOnline) {
    this.elements.serverModeToggle.checked = serverMode === "online";
    this.elements.serverModeBadge.textContent = isEnabled ? texts.onlineStatus : texts.offlineStatus;
    this.elements.serverModeBadge.classList.toggle("is-offline", !isEnabled);
    this.elements.serverModeBadge.title = isEnabled
      ? texts.onlineReadyNotice
      : (isBrowserOnline ? texts.serverModeLabel : texts.browserOfflineNotice);
  }

  renderPlayerSidebar(summary, texts) {
    this.elements.sidebarPlayerName.textContent = summary.playerName || texts.guestPlayer;
    this.elements.statsPlayerName.textContent = texts.allPlayersLabel || texts.guestPlayer;
    this.elements.profileNameInput.value = summary.playerName === texts.guestPlayer ? "" : summary.playerName;
    this.elements.completedCategoriesCount.textContent = String(summary.completedCount);
    this.elements.bestCategoryName.textContent = summary.bestCategoryName || "-";

    const listMarkup = summary.items.map((item) => `
      <li>
        <strong>${item.title}</strong>
        <div class="meta-text">${texts.bestLabel}: ${item.best}%</div>
        <div class="meta-text">${texts.attemptsLabel}: ${item.attempts}</div>
      </li>
    `).join("");

    this.elements.sidebarProgressList.innerHTML = listMarkup;
  }

  renderStatsHistory(entries, texts) {
    if (!entries.length) {
      this.elements.statsTableBody.innerHTML = "";
      this.elements.statsTableEmpty.hidden = false;
      return;
    }

    this.elements.statsTableEmpty.hidden = true;
    this.elements.statsTableBody.innerHTML = entries.map((entry) => {
      const score = `${entry.correct || 0}/${(entry.correct || 0) + (entry.wrong || 0)}`;
      const date = entry.timestamp ? new Date(entry.timestamp).toLocaleString() : "-";
      return `
        <tr>
          <td><strong>${entry.name || "-"}</strong></td>
          <td>${entry.categoryTitle || entry.categoryId || "-"}</td>
          <td>${score}</td>
          <td>${entry.accuracy || 0}%</td>
          <td>${date}</td>
        </tr>
      `;
    }).join("");
  }

  renderStatsCategoryOptions(options, selectedValue, texts) {
    this.elements.statsCategoryFilter.innerHTML = [
      `<option value="all">${texts.statsAllCategories || "All categories"}</option>`,
      ...options.map((option) => `<option value="${option.id}"${option.id === selectedValue ? " selected" : ""}>${option.title}</option>`)
    ].join("");
  }

  setStatsSortButtons(filters) {
    this.elements.statsScoreSortButton.textContent = filters.scoreOrder === "desc" ? "↓" : "↑";
    this.elements.statsDateSortButton.textContent = filters.dateOrder === "desc" ? "↓" : "↑";
  }

  showNameModal(initialName = "", statusText = "") {
    this.elements.nameModal.hidden = false;
    this.elements.modalNameInput.value = initialName;
    this.elements.modalNameStatus.textContent = statusText;
    window.setTimeout(() => this.elements.modalNameInput.focus(), 10);
  }

  hideNameModal() {
    this.elements.nameModal.hidden = true;
    this.elements.modalNameStatus.textContent = "";
  }

  showModalStatus(text) {
    this.elements.modalNameStatus.textContent = text;
  }

  updateNav(activeView) {
    [this.elements.navHomeButton, this.elements.navStatsButton, this.elements.navContactsButton].forEach((button) => {
      button.classList.toggle("active", button.dataset.view === activeView);
    });
  }

  bindCategorySelect(handler) {
    this.elements.categoryGrid.addEventListener("click", (event) => {
      const card = event.target.closest("[data-category]");
      if (!card) {
        return;
      }
      handler(card.dataset.category);
    });
  }

  bindAnswerSelect(handler) {
    this.elements.answersContainer.addEventListener("click", (event) => {
      const button = event.target.closest("[data-index]");
      if (!button || button.disabled) {
        return;
      }
      handler(Number(button.dataset.index));
    });
  }

  bindLanguageChange(handler) {
    this.elements.languageSelect.addEventListener("change", (event) => handler(event.target.value));
  }

  bindThemeChange(handler) {
    this.elements.themeSelect.addEventListener("change", (event) => handler(event.target.value));
  }

  bindRetry(handler) {
    this.elements.retryQuizButton.addEventListener("click", handler);
  }

  bindSave(handler) {
    this.elements.saveResultButton.addEventListener("click", () => {
      handler(this.elements.playerNameInput.value);
    });
  }

  bindChooseAnother(handler) {
    this.elements.chooseAnotherButton.addEventListener("click", handler);
  }

  bindBack(handler) {
    this.elements.backToCategoriesButton.addEventListener("click", handler);
  }

  bindResize(handler) {
    window.addEventListener("resize", handler);
  }

  bindNavigation(handler) {
    [this.elements.navHomeButton, this.elements.navStatsButton, this.elements.navContactsButton].forEach((button) => {
      button.addEventListener("click", () => handler(button.dataset.view));
    });
  }

  bindConnectionChange(handler) {
    window.addEventListener("online", handler);
    window.addEventListener("offline", handler);
  }

  bindServerModeChange(handler) {
    this.elements.serverModeToggle.addEventListener("change", (event) => {
      handler(event.target.checked ? "online" : "offline");
    });
  }

  bindProfileSave(handler) {
    this.elements.saveProfileButton.addEventListener("click", () => {
      handler(this.elements.profileNameInput.value);
    });
  }

  bindLogout(handler) {
    this.elements.logoutButton.addEventListener("click", handler);
  }

  bindModalSave(handler) {
    this.elements.modalSaveButton.addEventListener("click", () => {
      handler(this.elements.modalNameInput.value);
    });
  }

  bindModalCancel(handler) {
    this.elements.modalCancelButton.addEventListener("click", handler);
  }

  bindStatsCategoryFilter(handler) {
    this.elements.statsCategoryFilter.addEventListener("change", (event) => {
      handler(event.target.value);
    });
  }

  bindStatsScoreSort(handler) {
    this.elements.statsScoreSortButton.addEventListener("click", handler);
  }

  bindStatsDateSort(handler) {
    this.elements.statsDateSortButton.addEventListener("click", handler);
  }

  showProfileStatus(text) {
    this.elements.profileStatus.textContent = text;
  }
}

class QuizPresenter {
  constructor(model, view) {
    this.model = model;
    this.view = view;
    this.deferredPrompt = null;
    this.resizeTimer = null;
    this.pendingCategoryId = null;
    this.statsFilters = {
      categoryId: "all",
      dateOrder: "desc",
      scoreOrder: "desc"
    };
  }

  init() {
    this.registerServiceWorker();
    this.setupInstallPrompt();
    this.bindEvents();
    this.syncUI();
  }

  bindEvents() {
    this.view.bindCategorySelect((categoryId) => {
      this.startCategory(categoryId);
    });
    this.view.bindAnswerSelect((answerIndex) => this.handleAnswer(answerIndex));
    this.view.bindLanguageChange((language) => {
      this.model.setLanguage(language);
      this.syncUI();
    });
    this.view.bindThemeChange((theme) => {
      this.model.setTheme(theme);
      this.view.setTheme(theme, this.model.language);
      this.refreshSidebar();
    });
    this.view.bindServerModeChange((mode) => {
      this.model.setServerMode(mode);
      this.syncUI();
    });
    this.view.bindProfileSave((name) => this.handleProfileSave(name));
    this.view.bindLogout(() => this.handleLogout());
    this.view.bindNavigation((view) => this.openView(view));
    this.view.bindModalSave((name) => this.handleModalSave(name));
    this.view.bindModalCancel(() => this.handleModalCancel());
    this.view.bindStatsCategoryFilter((categoryId) => this.handleStatsCategoryFilter(categoryId));
    this.view.bindStatsScoreSort(() => this.handleStatsScoreSort());
    this.view.bindStatsDateSort(() => this.handleStatsDateSort());
    this.view.bindConnectionChange(() => this.syncUI());
    this.view.bindRetry(() => {
      this.startCategory(this.model.currentCategory);
    });
    this.view.bindSave((name) => {
      this.handleSaveResult(name);
    });
    this.view.bindChooseAnother(() => this.showCategories());
    this.view.bindBack(() => this.showCategories());
    this.view.bindResize(() => {
      window.clearTimeout(this.resizeTimer);
      this.resizeTimer = window.setTimeout(() => this.view.rerenderQuestion(this.model.getTexts()), 100);
    });
  }

  syncUI() {
    const texts = this.model.getTexts();
    this.view.translate(this.model.language);
    this.view.setTheme(this.model.theme, this.model.language);
    this.view.renderCategories(this.model.getCategories(), texts, this.model.currentCategory);
    this.view.setServerModeState(this.model.serverMode, this.model.isServerEnabled(), texts, navigator.onLine);
    this.view.showServerStatus(this.model.isServerEnabled() ? texts.serverReady : texts.browserOfflineNotice);
    this.refreshSidebar();
    this.showCategories();
  }

  showCategories() {
    this.view.showScreen("categoryScreen");
    this.view.updateNav("home");
    this.view.renderCategories(this.model.getCategories(), this.model.getTexts(), this.model.currentCategory);
  }

  openView(view) {
    if (view === "stats") {
      this.view.showScreen("statsScreen");
      this.view.updateNav("stats");
      this.refreshSidebar();
      this.view.renderStatsCategoryOptions(this.model.getCategories().map(({ id, title }) => ({ id, title })), this.statsFilters.categoryId, this.model.getTexts());
      this.view.setStatsSortButtons(this.statsFilters);
      this.loadStatsHistory();
      return;
    }

    if (view === "contacts") {
      this.view.showScreen("contactsScreen");
      this.view.updateNav("contacts");
      return;
    }

    this.showCategories();
  }

  refreshSidebar() {
    this.view.renderPlayerSidebar(this.model.getPlayerProgressSummary(), this.model.getTexts());
    this.view.renderCategories(this.model.getCategories(), this.model.getTexts(), this.model.currentCategory);
  }

  async startCategory(categoryId) {
    if (!this.model.preferredName) {
      this.pendingCategoryId = categoryId;
      this.view.showNameModal(this.view.elements.profileNameInput.value, this.model.getTexts().nameRequiredText);
      return;
    }

    await this.startCategoryInternal(categoryId);
  }

  async startCategoryInternal(categoryId) {
    try {
      if (categoryId === SERVER_CATEGORY_ID) {
        this.view.showServerStatus(this.model.getTexts().serverLoading);
      } else {
        this.view.showServerStatus(this.model.getTexts().serverReady);
      }

      const category = await this.model.startQuiz(categoryId);
      if (!category) {
        return;
      }
      this.view.showScreen("quizScreen");
      this.view.updateNav("home");
      this.renderCurrentQuestion();
    } catch (error) {
      console.error(error);
      const texts = this.model.getTexts();
      this.view.showServerStatus(`${texts.serverUnavailable} ${texts.serverDiagnosticPrefix} ${error.message}`);
      this.showCategories();
    }
  }

  renderCurrentQuestion() {
    const question = this.model.getCurrentQuestion();
    if (!question) {
      return;
    }
    const categoryMeta = this.model.currentCategory === SERVER_CATEGORY_ID
      ? (this.model.currentCategoryMeta || { title: this.model.getTexts().serverCategoryTitle })
      : this.model.data[this.model.language][this.model.currentCategory];
    this.view.renderQuestion(question, categoryMeta, this.model.getTexts());
    this.view.updateProgress(this.model.getCounter(), this.model.correct, this.model.wrong, this.model.getProgress());
  }

  async handleAnswer(answerIndex) {
    const result = this.model.currentCategory === SERVER_CATEGORY_ID
      ? await this.model.submitRemoteAnswer(answerIndex)
      : this.model.submitAnswer(answerIndex);
    if (!result) {
      return;
    }

    this.view.showAnswerFeedback(result);
      this.view.updateProgress(this.model.getCounter(), this.model.correct, this.model.wrong, this.model.getProgress());
  
      if (this.model.isFinished()) {
        const summary = this.model.finishQuiz();
        const texts = this.model.getTexts();
        const preferredName = this.model.preferredName;
        let leaderboardEntries = this.model.getPlayerLeaderboard();
        let saveStatusText = (texts.autoSaveNotice || "").replace("{name}", preferredName);

        this.model.savePlayerResult(preferredName);
        leaderboardEntries = this.model.getPlayerLeaderboard();
        try {
          await this.model.saveServerResult(preferredName);
          const serverLeaderboardAfterSave = await this.model.getServerLeaderboard();
          if (serverLeaderboardAfterSave && Array.isArray(serverLeaderboardAfterSave.entries) && serverLeaderboardAfterSave.entries.length > 0) {
            leaderboardEntries = serverLeaderboardAfterSave.entries;
          }
          saveStatusText = texts.saveServerSuccess || saveStatusText;
        } catch (error) {
          console.error(error);
          saveStatusText = texts.saveServerFallback || saveStatusText;
        }

        try {
          const serverLeaderboard = await this.model.getServerLeaderboard();
          if (serverLeaderboard && Array.isArray(serverLeaderboard.entries) && serverLeaderboard.entries.length > 0) {
            leaderboardEntries = serverLeaderboard.entries;
        }
      } catch (error) {
        console.error(error);
      }

        this.view.renderResult(
          this.model.currentCategoryMeta ? this.model.currentCategoryMeta.title : this.model.currentCategory,
          summary,
          this.model.getRanking(),
          texts,
          {
            showSavePanel: false,
            preferredName,
            statusText: saveStatusText
          }
        );
        this.view.renderPlayerLeaderboard(leaderboardEntries, texts);
        this.view.showScreen("resultScreen");
        this.view.updateNav("home");
        this.refreshSidebar();
      return;
    }

    window.setTimeout(() => {
      if (this.model.nextQuestion()) {
        this.renderCurrentQuestion();
      }
    }, 650);
  }

  async handleSaveResult(name) {
    const texts = this.model.getTexts();
    const saved = this.model.savePlayerResult(name);
    if (!saved) {
      this.view.showSaveStatus(texts.saveEmptyName || "Please enter a name first.");
      return;
    }

    let statusText = texts.saveSuccess || "Result saved.";
    let entries = this.model.getPlayerLeaderboard();

    try {
      await this.model.saveServerResult(name);
      const serverLeaderboard = await this.model.getServerLeaderboard();
      if (serverLeaderboard && Array.isArray(serverLeaderboard.entries) && serverLeaderboard.entries.length > 0) {
        entries = serverLeaderboard.entries;
      }
      statusText = texts.saveServerSuccess || statusText;
    } catch (error) {
      console.error(error);
      statusText = texts.saveServerFallback || statusText;
    }

    this.view.renderPlayerLeaderboard(entries, texts);
    this.view.showSaveStatus(statusText);
    this.refreshSidebar();
  }

  handleProfileSave(name) {
    const texts = this.model.getTexts();
    const saved = this.model.saveProfileName(name);
    if (!saved) {
      this.view.showProfileStatus(texts.profileEmptyName);
      return;
    }

    this.refreshSidebar();
    this.view.showProfileStatus(texts.profileSaved);
  }

  handleLogout() {
    const texts = this.model.getTexts();
    this.model.logoutProfile();
    this.pendingCategoryId = null;
    this.statsFilters.categoryId = "all";
    this.view.hideNameModal();
    this.refreshSidebar();
    this.view.showProfileStatus(texts.profileLoggedOut);
    if (this.view.elements.statsScreen.classList.contains("active")) {
      this.view.renderStatsCategoryOptions(this.model.getCategories().map(({ id, title }) => ({ id, title })), this.statsFilters.categoryId, texts);
      this.view.setStatsSortButtons(this.statsFilters);
      this.loadStatsHistory();
    }
  }

  handleStatsCategoryFilter(categoryId) {
    this.statsFilters.categoryId = categoryId;
    this.loadStatsHistory();
  }

  handleStatsScoreSort() {
    this.statsFilters.scoreOrder = this.statsFilters.scoreOrder === "desc" ? "asc" : "desc";
    this.view.setStatsSortButtons(this.statsFilters);
    this.loadStatsHistory();
  }

  handleStatsDateSort() {
    this.statsFilters.dateOrder = this.statsFilters.dateOrder === "desc" ? "asc" : "desc";
    this.view.setStatsSortButtons(this.statsFilters);
    this.loadStatsHistory();
  }

  async handleModalSave(name) {
    const texts = this.model.getTexts();
    const saved = this.model.saveProfileName(name);
    if (!saved) {
      this.view.showModalStatus(texts.profileEmptyName);
      return;
    }

    this.view.hideNameModal();
    this.refreshSidebar();
    this.view.showProfileStatus(texts.profileSaved);

    if (this.pendingCategoryId) {
      const categoryId = this.pendingCategoryId;
      this.pendingCategoryId = null;
      await this.startCategoryInternal(categoryId);
    }
  }

  handleModalCancel() {
    this.pendingCategoryId = null;
    this.view.hideNameModal();
  }

  async loadStatsHistory() {
    const texts = this.model.getTexts();
    let entries = this.model.getLocalRecordHistory();

    try {
      const payload = await this.model.api.getRecordHistory();
      if (payload && Array.isArray(payload.entries)) {
        entries = payload.entries;
      }
    } catch (error) {
      console.error(error);
    }

    const categoryTitles = new Map(this.model.getCategories().map((category) => [category.id, category.title]));
    const filteredEntries = entries
      .filter((entry) => this.statsFilters.categoryId === "all" || entry.categoryId === this.statsFilters.categoryId)
      .map((entry) => ({
        ...entry,
        categoryTitle: categoryTitles.get(entry.categoryId) || entry.categoryTitle || entry.categoryId
      }))
      .sort((left, right) => {
        const scoreLeft = Number(left.correct || 0);
        const scoreRight = Number(right.correct || 0);
        if (scoreLeft !== scoreRight) {
          return this.statsFilters.scoreOrder === "desc" ? scoreRight - scoreLeft : scoreLeft - scoreRight;
        }

        const dateLeft = new Date(left.timestamp || 0).getTime();
        const dateRight = new Date(right.timestamp || 0).getTime();
        return this.statsFilters.dateOrder === "desc" ? dateRight - dateLeft : dateLeft - dateRight;
      });

    this.view.renderStatsCategoryOptions(this.model.getCategories().map(({ id, title }) => ({ id, title })), this.statsFilters.categoryId, texts);
    this.view.setStatsSortButtons(this.statsFilters);
    this.view.renderStatsHistory(filteredEntries, texts);
  }

  registerServiceWorker() {
    if (!("serviceWorker" in navigator)) {
      return;
    }

    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch((error) => {
        console.error("Service worker registration failed:", error);
      });
    });
  }

  setupInstallPrompt() {
    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      this.deferredPrompt = event;
      this.view.elements.installButton.hidden = false;
    });

    this.view.elements.installButton.addEventListener("click", async () => {
      if (!this.deferredPrompt) {
        return;
      }

      this.deferredPrompt.prompt();
      await this.deferredPrompt.userChoice;
      this.deferredPrompt = null;
      this.view.elements.installButton.hidden = true;
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const api = new ApiService();
  const model = new QuizModel(QUIZ_DATA, api);
  const view = new QuizView();
  const presenter = new QuizPresenter(model, view);
  presenter.init();
});
