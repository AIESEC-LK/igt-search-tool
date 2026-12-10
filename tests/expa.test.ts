import { afterEach, describe, expect, it, vi } from "vitest";
import { SourceUnavailableError } from "@/lib/data/source-error";
import { fetchExpa, programmeIds } from "@/lib/data/sources/expa";

const settings = { ttlSeconds: 600, maxStaleSeconds: 86400, timeoutMs: 5000 };

afterEach(() => {
  vi.restoreAllMocks();
});

describe("programmeIds", () => {
  it("defaults to Global Talent and Global Teacher", () => {
    expect(programmeIds(undefined)).toEqual([8, 9]);
    expect(programmeIds("")).toEqual([8, 9]);
    expect(programmeIds(" 9 ,x, 9")).toEqual([9]);
  });
});

describe("fetchExpa", () => {
  it("throws SourceUnavailableError when EXPA_TOKEN is missing", async () => {
    await expect(
      fetchExpa(settings, {
        endpoint: "https://gis-api.aiesec.org/graphql",
        token: "",
        committee: 1623,
        programmes: [8, 9],
        timeoutMs: 5000,
      }),
    ).rejects.toBeInstanceOf(SourceUnavailableError);
  });

  it("paginates through all pages from EXPA", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            data: { opportunities: { data: [{ id: "1", title: "Marketing Intern" }], paging: { total_pages: 2 } } },
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            data: { opportunities: { data: [{ id: "2", title: "Software Intern" }], paging: { total_pages: 2 } } },
          }),
          { status: 200 },
        ),
      );

    const rows = await fetchExpa(settings, {
      endpoint: "https://gis-api.aiesec.org/graphql",
      token: "test-token",
      committee: 1623,
      programmes: [8, 9],
      timeoutMs: 5000,
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(rows).toEqual([
      { id: "1", title: "Marketing Intern" },
      { id: "2", title: "Software Intern" },
    ]);
  });

  it("throws SourceUnavailableError on 401", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(new Response("Unauthorized", { status: 401 }));

    await expect(
      fetchExpa(settings, {
        endpoint: "https://gis-api.aiesec.org/graphql",
        token: "bad-token",
        committee: 1623,
        programmes: [8, 9],
        timeoutMs: 5000,
      }),
    ).rejects.toBeInstanceOf(SourceUnavailableError);
  });
});
