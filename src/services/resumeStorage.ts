import type { ResumeData } from "../types";

type ResumeStorage = Pick<Storage, "getItem" | "setItem">;
type StorageProvider = () => ResumeStorage;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function loadResumeData(
  getStorage: StorageProvider,
  fallback: ResumeData,
): ResumeData {
  try {
    const saved = getStorage().getItem("resume-data");
    if (!saved) return fallback;

    const parsed: unknown = JSON.parse(saved);
    if (!isRecord(parsed)) return fallback;

    const personalInfo = isRecord(parsed.personalInfo)
      ? parsed.personalInfo
      : {};

    return {
      personalInfo: {
        ...fallback.personalInfo,
        fullName: typeof personalInfo.fullName === "string" ? personalInfo.fullName : fallback.personalInfo.fullName,
        email: typeof personalInfo.email === "string" ? personalInfo.email : fallback.personalInfo.email,
        phone: typeof personalInfo.phone === "string" ? personalInfo.phone : fallback.personalInfo.phone,
        location: typeof personalInfo.location === "string" ? personalInfo.location : fallback.personalInfo.location,
        website: typeof personalInfo.website === "string" ? personalInfo.website : fallback.personalInfo.website,
      },
      experience: Array.isArray(parsed.experience) ? parsed.experience as ResumeData["experience"] : fallback.experience,
      education: Array.isArray(parsed.education) ? parsed.education as ResumeData["education"] : fallback.education,
      skills: Array.isArray(parsed.skills) ? parsed.skills.filter((skill): skill is string => typeof skill === "string") : fallback.skills,
    };
  } catch {
    // Storage may be unavailable or contain malformed JSON; keep the editor usable.
    return fallback;
  }
}

export function saveResumeData(
  getStorage: StorageProvider,
  data: ResumeData,
): boolean {
  try {
    getStorage().setItem("resume-data", JSON.stringify(data));
    return true;
  } catch {
    // Quota/security errors must not interrupt in-memory editing.
    return false;
  }
}
