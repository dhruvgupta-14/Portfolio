// Tiny BM25 retriever over the portfolio content - powers `ask` in the terminal.
import { achievements, education, experience, profile, projects, skillClusters } from "../data/profile.js";

const STOP = new Set(
  ("a an the and or of to in on for with is are was were be by at as from his he him i me my you your what which who " +
    "how does did do about tell any has have it its this that can could would show give list some kind work worked done")
    .split(" ")
);

// light stemmer: systems→system, built→build, labelling→label
const stem = (t) => {
  if (t === "built") return "build";
  if (t.length > 5 && t.endsWith("ing")) return t.slice(0, -3).replace(/(.)\1$/, "$1");
  if (t.length > 4 && t.endsWith("ed")) return t.slice(0, -2);
  if (t.length > 3 && t.endsWith("s") && !t.endsWith("ss")) return t.slice(0, -1);
  return t;
};

// keeps "multi-agent" / "llama-3.1" whole AND indexes their parts
export const tokenize = (s) =>
  (s.toLowerCase().match(/[a-z0-9+#]+(?:[.\-][a-z0-9]+)*/g) || [])
    .flatMap((t) => (t.includes("-") ? [t, ...t.split("-")] : [t]))
    .filter((t) => !STOP.has(t) && t.length > 1)
    .map(stem);

export function buildIndex() {
  const docs = [
    { id: "about.md", title: "about bio summary who", text: profile.about.join(" ") },
    ...experience.map((e) => ({
      id: `experience/${e.role.toLowerCase().replace(/\s+/g, "-")}`,
      title: `${e.role} ${e.org} experience internship`,
      text: `${e.role} at ${e.org}. ${e.period}. ${e.summary} ${e.bullets.join(" ")} ${e.tags.join(" ")}`,
    })),
    ...projects.map((p) => ({
      id: `projects/${p.slug}`,
      title: `${p.title} ${p.context} project ${p.stack.join(" ")} ${/hack/i.test(p.context) ? "hackathon competition" : ""}`,
      text: `${p.title} (${p.context}). ${p.aim} ${p.bullets.join(" ")} Stack: ${p.stack.join(", ")}.`,
    })),
    ...skillClusters.map((c) => ({
      id: `skills/${c.id}`,
      title: `${c.label} skills stack tech`,
      text: `${c.label} skills: ${c.items.join(", ")}.`,
    })),
    {
      id: "education.md",
      title: "education degree college university cgpa iit kharagpur school study studied student",
      text: `${education.college.name}, ${education.college.degree}, ${education.college.minor}, ${education.college.period}, CGPA ${education.college.cgpa}/10. Coursework: ${education.coursework
        .map((g) => g.items.join(", "))
        .join(", ")}.`,
    },
    {
      id: "achievements.log",
      title: "achievements awards accenture job offer placement",
      text: achievements.map((a) => `${a.title}. ${a.text}`).join(" "),
    },
    {
      id: "contact.txt",
      title: "contact email reach hire linkedin github",
      text: `Email ${profile.email} · LinkedIn ${profile.linkedin} · GitHub ${profile.github}`,
    },
  ].map((d) => {
    const body = tokenize(d.text);
    const head = tokenize(d.title);
    return { ...d, toks: [...body, ...head, ...head] }; // title terms count 3x
  });

  const df = new Map();
  docs.forEach((d) => new Set(d.toks).forEach((t) => df.set(t, (df.get(t) || 0) + 1)));
  const avg = docs.reduce((s, d) => s + d.toks.length, 0) / docs.length;
  return { docs, df, avg, N: docs.length };
}

export function retrieve(index, query, k = 2) {
  const q = [...new Set(tokenize(query))];
  const { docs, df, avg, N } = index;
  const K1 = 1.2;
  const B = 0.75;
  const scored = docs.map((d) => {
    let s = 0;
    for (const t of q) {
      const tf = d.toks.filter((x) => x === t).length;
      if (!tf) continue;
      const n = df.get(t) || 0;
      const idf = Math.log(1 + (N - n + 0.5) / (n + 0.5));
      s += idf * ((tf * (K1 + 1)) / (tf + K1 * (1 - B + B * (d.toks.length / avg))));
    }
    return { d, s };
  });
  const top = scored
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, k);
  const max = top[0]?.s || 1;
  return top.map((x) => ({ ...x, score: 0.55 + 0.42 * (x.s / max) }));
}
