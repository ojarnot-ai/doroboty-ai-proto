import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseState } from "./storage";
import { initialState, stateSchema } from "./model";

const root = path.resolve(import.meta.dirname, "../../..");
const dir = path.join(root, "docs/case/e4");
const jobIds: Record<string, string> = { K: "e1-job-k", Z: "e1-job-z" };

describe("E4 scenarios", () => {
  for (const code of ["K", "Z"]) {
    it(`scenario with the low-noise view on job ${code} imports and keeps version A unchanged`, () => {
      const raw = fs.readFileSync(path.join(dir, `scenario-szum-${code}.json`), "utf8");
      const state = parseState(raw);
      const e4 = state.applications.filter((a) => a.id.startsWith("e1-application-"));
      expect(e4).toHaveLength(16);
      for (const a of e4) {
        expect(a.ownership).toBeUndefined();
        expect(Boolean(a.originalAnswer)).toBe(a.jobId === jobIds[code]);
        expect(a.stage).toBe("submitted");
      }
      // Without the assistant the original equals the submitted answer; with it they differ.
      const versionC = e4.filter((a) => a.originalAnswer);
      expect(versionC.filter((a) => a.originalAnswer !== a.answer).length).toBeGreaterThan(4);
      for (const jobId of Object.values(jobIds))
        expect(e4.filter((a) => a.jobId === jobId)).toHaveLength(8);
      // Real outcomes never travel inside the importable state.
      expect(raw).not.toMatch(/continue|reject|continued/);
    });
  }

  it("keeps only the two importable scenarios in the shipped case folder", () => {
    expect(fs.readdirSync(dir).sort()).toEqual(["scenario-szum-K.json", "scenario-szum-Z.json"]);
  });

  it("keeps saves without an original answer valid", () => {
    expect(stateSchema.parse(initialState()).applications[0].originalAnswer).toBeUndefined();
  });
});
