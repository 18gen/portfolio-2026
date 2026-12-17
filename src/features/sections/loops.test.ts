import { describe, expect, it } from "vitest";

import { loopPolicy, readWithProgress } from "./loops";

describe("loopPolicy", () => {
  it("fetches every loop ahead on a computer", () => {
    expect(loopPolicy({ saveData: false, reducedMotion: false, finePointer: true })).toBe("ahead");
  });

  it("fetches a loop only as its row opens on a phone or a tablet", () => {
    expect(loopPolicy({ saveData: false, reducedMotion: false, finePointer: false })).toBe("on-open");
  });

  it("fetches a loop only as its row opens for someone saving data, even on a computer", () => {
    expect(loopPolicy({ saveData: true, reducedMotion: false, finePointer: true })).toBe("on-open");
  });

  it("never fetches a loop for someone asking for less motion, since none plays", () => {
    expect(loopPolicy({ saveData: false, reducedMotion: true, finePointer: true })).toBe("never");
    expect(loopPolicy({ saveData: true, reducedMotion: true, finePointer: false })).toBe("never");
  });
});

describe("readWithProgress", () => {
  const body = (pieces: number[]) =>
    new ReadableStream<Uint8Array>({
      start(controller) {
        for (const size of pieces) controller.enqueue(new Uint8Array(size));
        controller.close();
      },
    });

  it("tells how much has arrived as each piece comes, and keeps every byte", async () => {
    const told: number[] = [];
    const response = new Response(body([25, 25, 50]), { headers: { "content-length": "100", "content-type": "video/mp4" } });
    const blob = await readWithProgress(response, (fraction) => told.push(fraction));
    expect(told).toEqual([0.25, 0.5, 1]);
    expect(blob.size).toBe(100);
    expect(blob.type).toBe("video/mp4");
  });

  it("never tells more than all of it, should more arrive than the server said", async () => {
    const told: number[] = [];
    await readWithProgress(new Response(body([80, 80]), { headers: { "content-length": "100" } }), (fraction) => told.push(fraction));
    expect(told).toEqual([0.8, 1]);
  });

  it("reads a body of unknown size whole and tells nothing", async () => {
    const told: number[] = [];
    const blob = await readWithProgress(new Response(body([10, 10])), (fraction) => told.push(fraction));
    expect(told).toEqual([]);
    expect(blob.size).toBe(20);
  });
});
