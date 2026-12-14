// cast-and-reel.js — the feel of fishing: where a cast lands, how long a fish
// takes to find the bait, and the fight itself. Two decisions run the fight:
// tension (hold to reel, ease off on the surge) and steering — the fish
// pulls toward snags (rocks and drowned logs between it and the dock) and
// the angler steers it clear with A/D or the arrow keys. Dragging the line
// across a snag spikes strain; passing clean tires the fish faster.

import { BAITS } from './species-and-spots.js';

// Power 0..1 and rod level decide the landing spot. depth 0..1 is how far
// across the lake the bobber sits, judged against the spot's sweet band.
export function castLanding(power, rodLevel) {
  const reach = 0.62 + rodLevel * 0.13;
  const depth = Math.min(1, 0.12 + power * reach);
  return {
    depth,
    x: 500 + depth * 680,
    y: 512 + depth * 92,
  };
}

// Seconds until a fish commits. Bait speed, darkness and the lantern all
// matter; a cast in the sweet band is found sooner.
export function biteDelaySeconds(rng, baitId, hour, lanternLevel, inSweetBand) {
  const bait = BAITS.find((b) => b.id === baitId);
  let delay = (2.6 + rng() * 4.2) / bait.biteSpeed;
  if (inSweetBand) delay *= 0.72;
  const night = hour >= 20 || hour < 5.5;
  if (night) delay *= lanternLevel > 0 ? 1 / (1 + lanternLevel * 0.4) : 2.1;
  return Math.max(0.9, delay);
}

export function createFight(species, kg, perfectHook, castDepth) {
  return {
    species,
    kg,
    perfectHook,
    distance: 0.35 + castDepth * 0.6, // 1 = far out, 0 = at the dock
    tension: 0.34,
    strain: 0,
    stamina: 1,
    staminaMax: species.stamina * (0.75 + kg / species.maxKg),
    surging: false,
    telegraph: 0,
    surgeLeft: 0,
    nextSurgeIn: 1.6 + Math.random() * 1.6,
    leapPhase: Math.random() * Math.PI * 2,
    escaped: false,
    snapped: false,
    landed: false,
    // Steering: lane -1 (left) .. 1 (right). Two snags sit between the
    // fish and the dock; the fish drifts toward the next one's lane,
    // hardest while surging, and the angler steers against the pull.
    lane: 0,
    steer: 0,
    snags: [
      { at: 0.52, lane: Math.random() < 0.5 ? -0.62 : 0.62, kind: 'rock', passed: false },
      { at: 0.27, lane: Math.random() < 0.5 ? -0.58 : 0.58, kind: 'log', passed: false },
    ],
    snagHits: 0,
    cleanPasses: 0,
  };
}

// Advances the fight. Returns event flags for sound and splash effects.
export function updateFight(fight, dt, holding, gearLevels, rng, steer = 0) {
  const events = { surgeStarted: false, telegraphStarted: false, snapped: false, landed: false, escaped: false, snagHit: false, cleanPass: false };
  const prevDistance = fight.distance;
  fight.steer = steer;
  const fish = fight.species;
  const tired = fight.stamina <= 0;

  // Surge cycle: a readable telegraph (the fish tilts, the line reddens),
  // then the surge itself. Stronger fish surge sooner and longer.
  if (!tired) {
    if (fight.surging) {
      fight.surgeLeft -= dt;
      if (fight.surgeLeft <= 0) {
        fight.surging = false;
        fight.nextSurgeIn = (2.4 + rng() * 2.2) / (0.55 + fish.fight * 0.6);
      }
    } else if (fight.telegraph > 0) {
      fight.telegraph -= dt;
      if (fight.telegraph <= 0) {
        fight.surging = true;
        fight.surgeLeft = 0.75 + fish.fight * 0.45;
        events.surgeStarted = true;
      }
    } else {
      fight.nextSurgeIn -= dt;
      if (fight.nextSurgeIn <= 0) {
        fight.telegraph = 0.55;
        events.telegraphStarted = true;
      }
    }
  }

  // Tension: reeling loads the line, resting unloads it, a surge loads it
  // hard if you keep holding and gently if you give line.
  const lineTolerance = 1 + gearLevels.line * 0.3;
  if (holding) {
    fight.tension += dt * (0.34 + fish.fight * 0.22) * (tired ? 0.45 : 1);
  } else {
    fight.tension -= dt * 1.15;
  }
  if (fight.surging) {
    fight.tension += dt * (holding ? 0.62 : 0.16) * fish.fight;
  }
  fight.tension = Math.max(0.04, Math.min(1.05, fight.tension));

  // Strain is the slow killer: brief red is fine, living there snaps line.
  if (fight.tension > 0.82) {
    fight.strain += (dt * (fight.tension - 0.82) * 2.6) / lineTolerance;
  } else {
    fight.strain = Math.max(0, fight.strain - dt * 0.14);
  }
  if (fight.strain >= 1) {
    fight.snapped = true;
    events.snapped = true;
    return events;
  }

  // Distance and stamina: reeling in the green band tires the fish; slack
  // line lets it run back out.
  const reelSpeed = 0.105 * (1 + gearLevels.reel * 0.26);
  if (holding && fight.tension < 0.9) {
    const inGreen = fight.tension >= 0.18 && fight.tension <= 0.68;
    fight.distance -= dt * reelSpeed * (tired ? 1.7 : 1);
    if (inGreen && !tired) {
      fight.stamina -= (dt * 0.16 * (fight.perfectHook ? 1.25 : 1)) / fight.staminaMax;
    }
  } else if (!holding) {
    fight.distance += dt * 0.028 * fish.fight * (tired ? 0.3 : 1);
    if (fight.surging) fight.distance += dt * 0.05 * fish.fight;
  }
  fight.stamina = Math.max(0, fight.stamina);
  fight.distance = Math.max(0, fight.distance);

  // Steering: the angler's A/D input moves the fish across the lane; the
  // fish itself pulls toward the next snag, hardest on a surge.
  const upcoming = fight.snags.find((snag) => !snag.passed);
  fight.lane += steer * dt * 1.25;
  if (upcoming && !tired) {
    const pull = (fight.surging ? 0.5 : fight.telegraph > 0 ? 0.34 : 0.16) * fish.fight;
    fight.lane += Math.sign(upcoming.lane - fight.lane) * Math.min(Math.abs(upcoming.lane - fight.lane), pull * dt);
  }
  fight.lane = Math.max(-1, Math.min(1, fight.lane));

  // Crossing a snag's distance: clear lane tires the fish, a dragged line
  // spikes strain and gives the fish line back.
  for (const snag of fight.snags) {
    if (!snag.passed && prevDistance > snag.at && fight.distance <= snag.at) {
      snag.passed = true;
      if (Math.abs(fight.lane - snag.lane) < 0.38) {
        fight.snagHits += 1;
        fight.strain = Math.min(1, fight.strain + 0.34 / lineTolerance);
        fight.tension = Math.min(1.02, fight.tension + 0.24);
        fight.distance += 0.07;
        events.snagHit = true;
        if (fight.strain >= 1) { fight.snapped = true; events.snapped = true; }
      } else {
        fight.cleanPasses += 1;
        fight.stamina = Math.max(0, fight.stamina - 0.07 / fight.staminaMax);
        events.cleanPass = true;
      }
    }
  }

  if (fight.distance >= 1.08) {
    fight.escaped = true;
    events.escaped = true;
  } else if (fight.distance <= 0.03 || (tired && fight.distance <= 0.16)) {
    fight.landed = true;
    events.landed = true;
  }
  return events;
}

// Where the hooked fish is drawn: mostly under the surface thrashing toward
// the dock, breaking out in leaps whose height grows as it nears the boards.
export function fightFishPose(fight, t, bobberX) {
  const dockEdgeX = 452;
  const x = dockEdgeX + fight.distance * (bobberX - dockEdgeX) + (fight.lane ?? 0) * 66;
  const leap = Math.max(0, Math.sin(t * 1.9 + fight.leapPhase));
  const leapHeight = Math.pow(leap, 2.4) * (120 + (1 - fight.distance) * 130);
  const surfaceY = 540 + fight.distance * 70;
  const y = surfaceY - leapHeight;
  const angle = leapHeight > 26
    ? -0.85 + leap * 0.9
    : Math.sin(t * 3.1 + fight.leapPhase) * 0.22 + (fight.telegraph > 0 ? 0.5 : 0);
  return { x, y, angle: angle + (fight.steer ?? 0) * -0.12, airborne: leapHeight > 30, surfaceY };
}

// The next snag the fish will be dragged past, for the steer indicator.
export function nextSnag(fight) {
  return fight?.snags?.find((snag) => !snag.passed) ?? null;
}
