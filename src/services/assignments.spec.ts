import { describe, expect, it } from "bun:test";
import { mockCommands } from "../test/mock-commands";

mockCommands({
  loadWeekEvents: () =>
    Promise.resolve({
      status: "ok",
      data: [
        {
          employeeReference: "/v1/contacts/1",
          events: [
            {
              uid: "absence-1",
              kind: "absence",
              title: "Urlaub",
              date: "2026-12-14",
              projectPending: false,
            },
          ],
        },
      ],
    }),
  resolveWeekProjects: () =>
    Promise.resolve({
      status: "ok",
      data: {
        "/v1/projects/1": { name: "Bad", status: "in_progress" },
        "/v1/projects/2": null,
      },
    }),
});

const { loadWeekEvents, resolveWeekProjects } = await import("./assignments");

describe("loadWeekEvents", () => {
  it("fills fields the backend leaves out with null", async () => {
    expect(await loadWeekEvents("2026-12-14", null, "display")).toEqual([
      {
        employeeReference: "/v1/contacts/1",
        error: null,
        events: [
          {
            uid: "absence-1",
            kind: "absence",
            title: "Urlaub",
            date: "2026-12-14",
            projectPending: false,
            projectStatus: null,
            projectCategory: null,
            startTime: null,
            endTime: null,
            href: null,
            projectRef: null,
            orderIndex: null,
          },
        ],
      },
    ]);
  });
});

describe("resolveWeekProjects", () => {
  it("fills a missing category with null and keeps unresolved projects", async () => {
    expect(
      await resolveWeekProjects(["/v1/projects/1", "/v1/projects/2"], false),
    ).toEqual({
      "/v1/projects/1": { name: "Bad", status: "in_progress", category: null },
      "/v1/projects/2": null,
    });
  });
});
