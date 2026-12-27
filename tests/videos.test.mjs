import { test } from "node:test";
import assert from "node:assert/strict";
import { recordingSpeed, videos } from "../videos.js";
import { videoPosition } from "../track.js";

test("each ride has separate primary and alternate embeds", () => {
  const ids = Object.values(videos).flatMap(([primary, alternate]) => [
    primary,
    alternate,
  ]);
  assert.equal(new Set(ids).size, 10);
  for (const id of ids) assert.match(id, /^[\w-]{11}$/);
});

test("distance tracks the same fraction of each clip after metadata loads", () => {
  assert.equal(recordingSpeed(10, 0, 25), 25);
  const base = recordingSpeed(10, 1800, 25);
  assert.equal(videoPosition(5000, 3, base).seconds, 900);
});
