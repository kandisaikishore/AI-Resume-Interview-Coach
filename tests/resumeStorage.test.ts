import assert from "node:assert/strict";
import { test } from "node:test";
import type { ResumeData } from "../src/types";
import { loadResumeData, saveResumeData } from "../src/services/resumeStorage";

const fallback: ResumeData = {
  personalInfo: { fullName: "", email: "", phone: "", location: "", website: "" },
  experience: [],
  education: [],
  skills: [],
};

function memoryStorage(initial: string | null = null) {
  let value = initial;
  return {
    getItem: () => value,
    setItem: (_key: string, next: string) => { value = next; },
    value: () => value,
  };
}

test("malformed saved JSON falls back instead of throwing", () => {
  const storage = memoryStorage("{not-json");
  assert.equal(loadResumeData(() => storage, fallback), fallback);
});

test("unavailable browser storage falls back instead of throwing", () => {
  assert.equal(loadResumeData(() => { throw new Error("blocked"); }, fallback), fallback);
});

test("incomplete saved data is normalized to the resume shape", () => {
  const storage = memoryStorage(JSON.stringify({ personalInfo: { fullName: "Kishore" }, skills: ["Java", 42] }));
  const loaded = loadResumeData(() => storage, fallback);
  assert.equal(loaded.personalInfo.fullName, "Kishore");
  assert.equal(loaded.personalInfo.email, "");
  assert.deepEqual(loaded.experience, []);
  assert.deepEqual(loaded.education, []);
  assert.deepEqual(loaded.skills, ["Java"]);
});

test("save reports storage failures without throwing", () => {
  const data = { ...fallback, personalInfo: { ...fallback.personalInfo, fullName: "Kishore" } };
  assert.equal(saveResumeData(() => { throw new Error("blocked"); }, data), false);
});

test("save persists resume data when storage is available", () => {
  const storage = memoryStorage();
  assert.equal(saveResumeData(() => storage, fallback), true);
  assert.deepEqual(JSON.parse(storage.value() ?? "null"), fallback);
});
