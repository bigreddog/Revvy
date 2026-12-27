import { test } from "node:test";
import assert from "node:assert/strict";
import { videoPosition } from "../track.js";
test("constant speed recording maps position and rate independently", () => {
  assert.deepEqual(videoPosition(100, 5, 36), { seconds: 10, rate: 0.5 });
});
test("clip follows changing GPX pace and pauses without losing position", () => {
  const t = [0, 5, 15];
  assert.deepEqual(videoPosition(25, 5, 30, t), { seconds: 2.5, rate: 0.5 });
  assert.deepEqual(videoPosition(75, 5, 30, t), { seconds: 10, rate: 1 });
  assert.deepEqual(videoPosition(100, 0, 30, t), { seconds: 15, rate: 0 });
});
