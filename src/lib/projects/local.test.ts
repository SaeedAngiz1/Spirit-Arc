import { describe, expect, it } from "vitest";
import {
  createProjectRoomId,
  createProjectSlug,
  createProjectSnapshot,
  parseStoredProjects,
  sortProjectSnapshots,
  updateProjectSnapshot,
} from "./local";

describe("local project helpers", () => {
  it("creates stable project slugs and Liveblocks-ready room ids", () => {
    const createdAt = new Date("2026-06-08T10:00:00.000Z");
    const project = createProjectSnapshot(
      "AI Checkout / Payments",
      {
        nodes: [{ id: "web", type: "client", data: { label: "Web App" } }],
        edges: [],
        reasoning: "Start with a thin checkout graph.",
      },
      createdAt
    );

    expect(createProjectSlug(project.name)).toBe("ai-checkout-payments");
    expect(project.id).toBe(`ai-checkout-payments-${createdAt.getTime().toString(36)}`);
    expect(project.roomId).toBe(createProjectRoomId(project.id));
    expect(project.nodes).toHaveLength(1);
  });

  it("updates graph state without changing project identity", () => {
    const project = createProjectSnapshot("Payments", { nodes: [], edges: [] }, new Date("2026-06-08T10:00:00.000Z"));
    const updated = updateProjectSnapshot(
      project,
      {
        nodes: [{ id: "db", type: "database", data: { label: "Postgres" } }],
        edges: [],
        reasoning: "Persist transactions.",
      },
      "Payments Core",
      new Date("2026-06-08T11:00:00.000Z")
    );

    expect(updated.id).toBe(project.id);
    expect(updated.roomId).toBe(project.roomId);
    expect(updated.slug).toBe("payments-core");
    expect(updated.reasoning).toBe("Persist transactions.");
    expect(updated.updatedAt).toBe("2026-06-08T11:00:00.000Z");
  });

  it("parses and sorts valid stored projects while ignoring invalid entries", () => {
    const older = createProjectSnapshot("Older", { nodes: [], edges: [] }, new Date("2026-06-08T09:00:00.000Z"));
    const newer = createProjectSnapshot("Newer", { nodes: [], edges: [] }, new Date("2026-06-08T12:00:00.000Z"));

    expect(parseStoredProjects(JSON.stringify([older, { id: "bad" }, newer])).map((p) => p.name)).toEqual([
      "Newer",
      "Older",
    ]);
    expect(sortProjectSnapshots([older, newer]).map((p) => p.name)).toEqual(["Newer", "Older"]);
    expect(parseStoredProjects("{bad json")).toEqual([]);
  });
});
