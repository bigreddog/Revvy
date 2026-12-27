import { test } from "node:test";
import assert from "node:assert/strict";
import { RoutePlayer, gpsRides } from "../rides.js";

test("1× keeps the media clock through buffering and SIM resumes course sync", () => {
  const player = new RoutePlayer(null, gpsRides[0], () => {});
  player.part = 0;
  const video = player.active = {
    readyState: 4, paused: false, duration: 300, currentTime: 7,
    pause() { this.paused = true; },
    async play() { this.paused = false; },
  };
  player.sync(7, 0.4);
  assert.equal(video.playbackRate, 0.4);
  player.sync(12, 1, true);
  assert.equal(video.playbackRate, 1);
  assert.equal(video.currentTime, 7);
  player.sync(15, 0, true);
  assert.ok(video.paused);
  player.sync(17, 1, true);
  assert.equal(video.currentTime, 7);
  assert.ok(!video.paused);
  player.sync(19, 1.6);
  assert.equal(video.currentTime, 19);
  assert.equal(video.playbackRate, 1.6);
});
