import type {
  ClassAClassification,
  ClassBClassification,
  ClassCClassification,
  ClassDClassification,
} from "./pathClassTypes.interface.ts";

export type ClassAClassificationOverrides = Partial<ClassAClassification>;

export function buildClassAClassification(
  overrides?: ClassAClassificationOverrides,
): ClassAClassification {
  const base: ClassAClassification = {
    pathClass: "class-a",
    normalizedPath: "docs/agents/index.md",
    evaluationContext: "consumer-repo",
    inManagedDirectory: true,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type ClassAClassificationCorruptions = {
  [K in keyof ClassAClassification]?: unknown;
};

export function invalidateClassAClassification(
  corruptions: ClassAClassificationCorruptions,
): unknown {
  return { ...buildClassAClassification(), ...corruptions };
}

export type ClassBClassificationOverrides = Partial<ClassBClassification>;

export function buildClassBClassification(
  overrides?: ClassBClassificationOverrides,
): ClassBClassification {
  const base: ClassBClassification = {
    pathClass: "class-b",
    normalizedPath: ".gitignore",
    evaluationContext: "consumer-repo",
    strategy: "managed-block",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type ClassBClassificationCorruptions = {
  [K in keyof ClassBClassification]?: unknown;
};

export function invalidateClassBClassification(
  corruptions: ClassBClassificationCorruptions,
): unknown {
  return { ...buildClassBClassification(), ...corruptions };
}

export type ClassCClassificationOverrides = Partial<ClassCClassification>;

export function buildClassCClassification(
  overrides?: ClassCClassificationOverrides,
): ClassCClassification {
  const base: ClassCClassification = {
    pathClass: "class-c",
    normalizedPath: "docs/planning/milestones.md",
    evaluationContext: "consumer-repo",
    isPaynlessConfigException: false,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type ClassCClassificationCorruptions = {
  [K in keyof ClassCClassification]?: unknown;
};

export function invalidateClassCClassification(
  corruptions: ClassCClassificationCorruptions,
): unknown {
  return { ...buildClassCClassification(), ...corruptions };
}

export type ClassDClassificationOverrides = Partial<ClassDClassification>;

export function buildClassDClassification(
  overrides?: ClassDClassificationOverrides,
): ClassDClassification {
  const base: ClassDClassification = {
    pathClass: "class-d",
    normalizedPath: "docs/planning/milestones.md",
    evaluationContext: "paynless-staging",
    isForbiddenSitePath: false,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type ClassDClassificationCorruptions = {
  [K in keyof ClassDClassification]?: unknown;
};

export function invalidateClassDClassification(
  corruptions: ClassDClassificationCorruptions,
): unknown {
  return { ...buildClassDClassification(), ...corruptions };
}
