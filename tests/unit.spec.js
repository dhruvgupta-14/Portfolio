// Pure-logic tests (no browser): contact draft links, mini-RAG retrieval, content sanity.
import { test, expect } from "@playwright/test";
import { existsSync, readFileSync } from "node:fs";
import { buildDraft, gmailUrl, mailtoUrl, outlookUrl, plainText, MAX_MESSAGE } from "../src/lib/contact.js";
import { buildIndex, retrieve, tokenize } from "../src/lib/rag.js";
import { profile, projects, projectFilters, skillClusters, experience } from "../src/data/profile.js";

const TO = "dhruv@example.com";
const param = (url, key) => new URL(url).searchParams.get(key);

test.describe("contact draft", () => {
  test("uses the visitor's name in subject and signature", () => {
    const d = buildDraft({ name: "  Priya   Sharma ", message: "  Hello there  " });
    expect(d.subject).toBe("Portfolio: hello from Priya Sharma");
    expect(d.body).toBe("Hello there\n\n- Priya Sharma");
  });

  test("works without a name", () => {
    const d = buildDraft({ name: "   ", message: "Hi" });
    expect(d.subject).toBe("Portfolio: hello from a visitor");
    expect(d.body).toBe("Hi");
  });

  test("caps message length", () => {
    const d = buildDraft({ message: "x".repeat(MAX_MESSAGE + 500) });
    expect(d.body.length).toBe(MAX_MESSAGE);
  });

  const tricky = buildDraft({ name: "A&B", message: "Rate? 50% + bonus #1 = 😀\nline two & more" });

  test("Gmail link round-trips special characters", () => {
    const url = gmailUrl(TO, tricky);
    expect(url.startsWith("https://mail.google.com/mail/?view=cm")).toBe(true);
    expect(param(url, "to")).toBe(TO);
    expect(param(url, "su")).toBe(tricky.subject);
    expect(param(url, "body")).toBe(tricky.body);
  });

  test("Outlook link round-trips special characters", () => {
    const url = outlookUrl(TO, tricky);
    expect(param(url, "to")).toBe(TO);
    expect(param(url, "subject")).toBe(tricky.subject);
    expect(param(url, "body")).toBe(tricky.body);
  });

  test("mailto link uses CRLF line breaks and encodes everything", () => {
    const url = mailtoUrl(TO, tricky);
    expect(url.startsWith(`mailto:${TO}?`)).toBe(true);
    expect(url).toContain("%0D%0A");
    expect(url).not.toMatch(/[\s#]/); // raw spaces / newlines / # would break the link
    const body = decodeURIComponent(url.split("&body=")[1]);
    expect(body).toBe(tricky.body.replace(/\n/g, "\r\n"));
  });

  test("plain-text copy contains recipient, subject and body", () => {
    expect(plainText(TO, tricky)).toBe(`To: ${TO}\nSubject: ${tricky.subject}\n\n${tricky.body}`);
  });
});

test.describe("terminal `ask` retrieval", () => {
  const index = buildIndex();
  const top = (q) => retrieve(index, q, 3).map((h) => h.d.id);

  for (const [q, id] of [
    ["garch", "projects/inflation-garch"],
    ["money laundering", "projects/graph-aml-detection"],
    ["portfolio optimization", "projects/regime-portfolio"],
    ["multi agent", "projects/agri-multi-agent"],
    ["hackathon", "projects/research-paper-assistant"],
    ["cgpa", "education.md"],
    ["where did he study", "education.md"],
    ["how to contact", "contact.txt"],
    ["accenture", "achievements.log"],
    ["llm research", "experience/research-intern"],
  ]) {
    test(`"${q}" → ${id}`, () => expect(top(q)[0]).toBe(id));
  }

  test("RAG question surfaces RAG projects", () => {
    expect(top("what rag systems has he built")).toEqual(
      expect.arrayContaining(["projects/agri-multi-agent", "projects/research-paper-assistant"])
    );
  });

  test("empty / stop-word / gibberish queries return nothing", () => {
    expect(top("")).toEqual([]);
    expect(top("what is the")).toEqual([]);
    expect(top("qwzxv blorf")).toEqual([]);
  });

  test("scores are sorted and in (0, 1)", () => {
    const hits = retrieve(index, "llm rag agents", 3);
    expect(hits.length).toBeGreaterThan(1);
    hits.forEach((h, i) => {
      expect(h.score).toBeGreaterThan(0);
      expect(h.score).toBeLessThan(1);
      if (i) expect(h.score).toBeLessThanOrEqual(hits[i - 1].score);
    });
  });

  test("tokenizer splits hyphenated terms and drops stop words", () => {
    const t = tokenize("What multi-agent systems did he build?");
    expect(t).toEqual(expect.arrayContaining(["multi-agent", "multi", "agent", "system", "build"]));
    expect(t).not.toContain("what");
  });
});

test.describe("content sanity (catches mistakes when editing profile.js)", () => {
  test("project slugs are unique and categories are valid", () => {
    const slugs = projects.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    const cats = projectFilters.map((f) => f.id);
    projects.forEach((p) => expect(cats, p.slug).toContain(p.category));
  });

  test("every project has 3 metrics, bullets and a stack", () => {
    projects.forEach((p) => {
      expect(p.metrics, p.slug).toHaveLength(3);
      expect(p.bullets.length, p.slug).toBeGreaterThan(0);
      expect(p.stack.length, p.slug).toBeGreaterThan(0);
    });
  });

  test("skills map has a position for every cluster (max 6)", () => {
    expect(skillClusters.length).toBeLessThanOrEqual(6);
  });

  test("experience entries are complete", () => {
    experience.forEach((e) => {
      expect(e.role && e.org && e.period, e.role).toBeTruthy();
      expect(e.bullets.length).toBeGreaterThan(0);
    });
  });

  test("links are well-formed and the resume file exists", () => {
    expect(profile.linkedin).toMatch(/^https:\/\/www\.linkedin\.com\/in\/[\w-]+\/?$/);
    expect(profile.github).toMatch(/^https:\/\/github\.com\/[\w-]+$/);
    expect(profile.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
    expect(existsSync(new URL(`../public${profile.resume}`, import.meta.url))).toBe(true);
  });

  test("no long dashes in site copy (house style: plain hyphens)", () => {
    const src = readFileSync(new URL("../src/data/profile.js", import.meta.url), "utf8");
    expect(src).not.toMatch(/[—–]/);
  });
});
