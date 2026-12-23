import { describe, expect, test } from "vitest";
import { modelUrl } from "../../../src/pillars/home/features/baby/model/models";
import { type Journey, MODELLED, nearestModelled, stepFrom, travel } from "../../../src/pillars/home/features/baby/model/travel";

/** Every week it's drawn at on the way, and how long it takes. */
function journey(from: number, to: number, turning = 0) {
  let j: Journey = { at: from, to, speed: 0 };
  const weeks = [from];
  let seconds = 0;
  while (j.at !== to && seconds < 60) {
    j = travel(j, 1 / 60, turning);
    seconds += 1 / 60;
    if (Number.isInteger(j.at)) weeks.push(j.at);
  }
  return { weeks, seconds };
}

describe("the baby's way from week to week", () => {
  test("goes through every week between, on or back, stopping at each", () => {
    expect(journey(12, 16).weeks).toEqual([12, 13, 14, 15, 16]);
    expect(journey(16, 12).weeks).toEqual([16, 15, 14, 13, 12]);
  });

  test("a week takes about a second, and the whole way not a minute", () => {
    expect(journey(30, 31).seconds).toBeLessThan(1.5);
    expect(journey(MODELLED.first, MODELLED.last).seconds).toBeLessThan(15);
  });

  test("turning over takes longer", () => {
    expect(journey(31, 32, 3).seconds).toBeGreaterThan(journey(31, 32).seconds * 2);
  });

  test("a slow frame never carries it past a week", () => {
    expect(travel({ at: 12.5, to: 20, speed: 4 }, 5, 0).at).toBe(13);
    expect(travel({ at: 12.5, to: 3, speed: 4 }, 5, 0).at).toBe(12);
  });

  test("there, it stays", () => {
    expect(travel({ at: 12, to: 12, speed: 3 }, 1, 0)).toEqual({ at: 12, to: 12, speed: 0 });
  });

  test("a step is drawn from the lower week's model, whichever way it goes", () => {
    expect(stepFrom(12, 13)).toBe(12);
    expect(stepFrom(13, 12)).toBe(12);
    expect(stepFrom(12.4, 9)).toBe(12);
  });
});

describe("the models", () => {
  test("one for every week from the first with a body to the last", () => {
    for (let week = MODELLED.first; week <= MODELLED.last; week++) expect(modelUrl(week), `week ${week}`).toBeTruthy();
    expect(modelUrl(MODELLED.first - 1)).toBeUndefined();
  });

  test("the first weeks play down to the earliest", () => {
    expect(nearestModelled(2)).toBe(MODELLED.first);
    expect(nearestModelled(30)).toBe(30);
  });
});
