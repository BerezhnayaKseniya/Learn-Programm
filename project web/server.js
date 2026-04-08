"use strict";

const http = require("http");
const fs = require("fs/promises");
const path = require("path");

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || "0.0.0.0";
const ROOT_DIR = __dirname;
const DATA_DIR = path.join(ROOT_DIR, "server-data");
const RECORDS_FILE = path.join(DATA_DIR, "records.json");
const REMOTE_QUIZ_API_BASE = (process.env.REMOTE_QUIZ_API_BASE || "https://vogtserver.de:8888/api/").replace(/\/?$/, "/");
const REMOTE_QUIZ_USERNAME = process.env.REMOTE_QUIZ_USERNAME || "xeniya123@gmail.com";
const REMOTE_QUIZ_PASSWORD = process.env.REMOTE_QUIZ_PASSWORD || "123456";

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ico": "image/x-icon",
  ".webmanifest": "application/manifest+json; charset=utf-8"
};

function sendJson(response, statusCode, payload) {
  const body = JSON.stringify(payload);
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS"
  });
  response.end(body);
}

function moveCorrectAnswerFirst(answers, correctIndex) {
  const copy = answers.slice(0, 4);
  const safeIndex = Number.isInteger(correctIndex) && correctIndex >= 0 && correctIndex < copy.length ? correctIndex : 0;
  const [correctAnswer] = copy.splice(safeIndex, 1);
  return [correctAnswer, ...copy];
}

function shuffle(items) {
  const copy = items.slice();
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
}

function buildAuthHeaders() {
  const token = Buffer.from(`${REMOTE_QUIZ_USERNAME}:${REMOTE_QUIZ_PASSWORD}`).toString("base64");
  return {
    Accept: "application/json",
    Authorization: `Basic ${token}`
  };
}

function normalizeQuestion(rawQuestion) {
  if (!rawQuestion || typeof rawQuestion !== "object") {
    return null;
  }

  const prompt = rawQuestion.prompt || rawQuestion.question || rawQuestion.text || rawQuestion.a || rawQuestion.title;
  const rawAnswers = rawQuestion.answers || rawQuestion.options || rawQuestion.choices || rawQuestion.l;

  if (!prompt || !Array.isArray(rawAnswers) || rawAnswers.length < 4) {
    return null;
  }

  const answers = rawAnswers.map((answer) => String(answer)).slice(0, 4);
  const detectedCorrectIndex = Number.isInteger(rawQuestion.correctIndex)
    ? rawQuestion.correctIndex
    : Number.isInteger(rawQuestion.correct)
      ? rawQuestion.correct
      : typeof rawQuestion.correctAnswer === "string"
        ? answers.findIndex((answer) => answer === rawQuestion.correctAnswer)
        : 0;

  const normalized = {
    id: rawQuestion.id,
    prompt: String(prompt),
    answers: moveCorrectAnswerFirst(answers, detectedCorrectIndex)
  };

  if (rawQuestion.note || rawQuestion.notes || rawQuestion.notation) {
    normalized.note = rawQuestion.note || rawQuestion.notes || rawQuestion.notation;
    normalized.mode = "notes";
  } else if (rawQuestion.formula || rawQuestion.katex || rawQuestion.math) {
    normalized.formula = rawQuestion.formula || rawQuestion.katex || rawQuestion.math;
    normalized.mode = "formula";
  } else {
    normalized.mode = "text";
  }

  return normalized;
}

function pickQuestionArray(payload, category) {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (!payload || typeof payload !== "object") {
    return [];
  }

  if (Array.isArray(payload.questions)) {
    return payload.questions;
  }

  if (payload.data && Array.isArray(payload.data.questions)) {
    return payload.data.questions;
  }

  if (payload.data && Array.isArray(payload.data)) {
    return payload.data;
  }

  if (category && Array.isArray(payload[category])) {
    return payload[category];
  }

  const firstArray = Object.values(payload).find((value) => Array.isArray(value));
  return Array.isArray(firstArray) ? firstArray : [];
}

function normalizeRemotePayload(payload, language, category, fallbackTitle) {
  const rawQuestions = pickQuestionArray(payload, category);
  const questions = rawQuestions.map(normalizeQuestion).filter(Boolean);
  const title = payload && typeof payload === "object"
    ? payload.title || payload.categoryTitle || payload.name || fallbackTitle
    : fallbackTitle;

  return {
    title: title || fallbackTitle || (language === "de" ? "Server-Quiz" : language === "ru" ? "Серверный квиз" : "Server Quiz"),
    questions
  };
}

async function fetchExternalQuestions(language, category, limit) {
  const fallbackTitle = language === "de" ? "Server-Quiz" : language === "ru" ? "Серверный квиз" : "Server Quiz";
  const authHeaders = buildAuthHeaders();
  const collected = [];
  let page = 0;
  let lastPayload = null;

  while (true) {
    const url = `${REMOTE_QUIZ_API_BASE}quizzes?page=${page}`;
    const response = await fetch(url, { headers: authHeaders });
    if (!response.ok) {
      throw new Error(`${url} -> ${response.status}`);
    }

    const payload = await response.json();
    lastPayload = payload;
    const pageItems = Array.isArray(payload.content) ? payload.content : [];
    collected.push(...pageItems);

    if (payload.last || pageItems.length === 0) {
      break;
    }

    page += 1;
  }

  if (collected.length === 0) {
    throw new Error("External API returned no quiz entries.");
  }

  const randomizedQuestions = shuffle(collected).slice(0, limit);
  return normalizeRemotePayload({ ...lastPayload, content: randomizedQuestions }, language, category, fallbackTitle);
}

async function solveExternalQuiz(quizId, answerIndexes) {
  const authHeaders = buildAuthHeaders();
  const response = await fetch(`${REMOTE_QUIZ_API_BASE}quizzes/${quizId}/solve`, {
    method: "POST",
    headers: {
      ...authHeaders,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(answerIndexes)
  });

  if (!response.ok) {
    throw new Error(`Solve request failed with ${response.status}`);
  }

  return response.json();
}

async function ensureRecordsFile() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(RECORDS_FILE);
  } catch {
    await fs.writeFile(RECORDS_FILE, JSON.stringify({}, null, 2), "utf8");
  }
}

async function readRecords() {
  await ensureRecordsFile();
  const raw = await fs.readFile(RECORDS_FILE, "utf8");
  return JSON.parse(raw);
}

async function writeRecords(records) {
  await ensureRecordsFile();
  await fs.writeFile(RECORDS_FILE, JSON.stringify(records, null, 2), "utf8");
}

async function handleGetRecords(response, searchParams) {
  const language = (searchParams.get("language") || "").trim();
  const category = searchParams.get("category") || "";
  const records = await readRecords();
  let entries = [];

  if (language) {
    entries = (((records[language] || {})[category] || [])).slice(0, 10);
  } else {
    entries = Object.values(records || {})
      .flatMap((languageRecords) => ((languageRecords || {})[category] || []))
      .sort((left, right) =>
        (right.accuracy || 0) - (left.accuracy || 0) ||
        (right.correct || 0) - (left.correct || 0) ||
        new Date(right.timestamp || 0) - new Date(left.timestamp || 0)
      )
      .slice(0, 10);
  }

  sendJson(response, 200, { entries });
}

async function handleGetRecordHistory(response) {
  const records = await readRecords();
  const entries = Object.entries(records || {})
    .flatMap(([language, categories]) =>
      Object.entries(categories || {}).flatMap(([categoryId, categoryEntries]) =>
        (categoryEntries || []).map((entry) => ({
          ...entry,
          language,
          categoryId
        }))
      )
    )
    .sort((left, right) =>
      new Date(right.timestamp || 0) - new Date(left.timestamp || 0)
    );

  sendJson(response, 200, { entries });
}

async function handleSaveRecord(request, response) {
  const chunks = [];
  for await (const chunk of request) {
    chunks.push(chunk);
  }

  const body = chunks.length > 0 ? JSON.parse(Buffer.concat(chunks).toString("utf8")) : {};
  const name = String(body.name || "").trim();
  const language = String(body.language || "de");
  const categoryId = String(body.categoryId || "").trim();
  const categoryTitle = String(body.categoryTitle || categoryId).trim();
  const accuracy = Number(body.accuracy || 0);
  const correct = Number(body.correct || 0);
  const wrong = Number(body.wrong || 0);

  if (!name || !categoryId) {
    sendJson(response, 400, { error: "Missing name or categoryId." });
    return;
  }

  const records = await readRecords();
  records[language] = records[language] || {};
  records[language][categoryId] = records[language][categoryId] || [];
  records[language][categoryId].push({
    name,
    categoryTitle,
    accuracy,
    correct,
    wrong,
    timestamp: new Date().toISOString()
  });

  records[language][categoryId].sort((left, right) =>
    right.accuracy - left.accuracy ||
    right.correct - left.correct ||
    new Date(right.timestamp) - new Date(left.timestamp)
  );

  records[language][categoryId] = records[language][categoryId].slice(0, 10);
  await writeRecords(records);
  sendJson(response, 201, { ok: true, entries: records[language][categoryId] });
}

async function serveStatic(response, pathname) {
  const cleanPath = pathname === "/" ? "/index.html" : pathname;
  const safePath = path.normalize(decodeURIComponent(cleanPath)).replace(/^(\.\.[/\\])+/, "").replace(/^[/\\]+/, "");
  const filePath = path.join(ROOT_DIR, safePath);

  if (!filePath.startsWith(ROOT_DIR)) {
    sendJson(response, 403, { error: "Forbidden path." });
    return;
  }

  try {
    const stat = await fs.stat(filePath);
    const targetFile = stat.isDirectory() ? path.join(filePath, "index.html") : filePath;
    const data = await fs.readFile(targetFile);
    const extension = path.extname(targetFile).toLowerCase();
    response.writeHead(200, {
      "Content-Type": MIME_TYPES[extension] || "application/octet-stream",
      "Cache-Control": extension === ".html" ? "no-cache" : "public, max-age=3600"
    });
    response.end(data);
  } catch {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Not found");
  }
}

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host}`);

  if (request.method === "OPTIONS") {
    response.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS"
    });
    response.end();
    return;
  }

  try {
    if (url.pathname === "/api/health" && request.method === "GET") {
      sendJson(response, 200, {
        ok: true,
        remoteQuizApiBase: REMOTE_QUIZ_API_BASE
      });
      return;
    }

    if (url.pathname === "/api/external-questions" && request.method === "GET") {
      const language = url.searchParams.get("language") || "de";
      const category = url.searchParams.get("category") || "server";
      const limit = Number(url.searchParams.get("limit") || 10);
      try {
        const payload = await fetchExternalQuestions(language, category, limit);
        sendJson(response, 200, payload);
      } catch (error) {
        sendJson(response, 502, {
          error: "External API unavailable",
          details: error.message,
          remoteQuizApiBase: REMOTE_QUIZ_API_BASE
        });
      }
      return;
    }

    if (url.pathname.startsWith("/api/external-solve/") && request.method === "POST") {
      const quizId = url.pathname.split("/").pop();
      const chunks = [];
      for await (const chunk of request) {
        chunks.push(chunk);
      }
      const body = chunks.length > 0 ? JSON.parse(Buffer.concat(chunks).toString("utf8")) : [];

      try {
        const payload = await solveExternalQuiz(quizId, Array.isArray(body) ? body : []);
        sendJson(response, 200, payload);
      } catch (error) {
        sendJson(response, 502, {
          error: "External solve unavailable",
          details: error.message
        });
      }
      return;
    }

      if (url.pathname === "/api/records" && request.method === "GET") {
        await handleGetRecords(response, url.searchParams);
        return;
      }

      if (url.pathname === "/api/records/history" && request.method === "GET") {
        await handleGetRecordHistory(response);
        return;
      }

      if (url.pathname === "/api/records" && request.method === "POST") {
      await handleSaveRecord(request, response);
      return;
    }

    await serveStatic(response, url.pathname);
  } catch (error) {
    console.error(error);
    sendJson(response, 500, {
      error: "Server error",
      details: error.message
    });
  }
});

server.listen(PORT, HOST, async () => {
  await ensureRecordsFile();
  console.log(`Lernprogramm server running at http://localhost:${PORT}`);
  console.log(`External quiz base: ${REMOTE_QUIZ_API_BASE}`);
});
