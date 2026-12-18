import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  bounds, center, collision, curbZ, drive, halfWidth, inspect, spawn, terrain, reverseTrack,
} from '../src/drive.js'

const union = JSON.parse(readFileSync(new URL('../public/data/union.json', import.meta.url)))
const hill = terrain(union.profile)

test('backup guides track both rear wheels through the simulated turn', () => {
  for (const steer of [-.625, 0, .625]) {
    const p = { ...spawn(65), hold:0, gear:-1, v:-1, brake:0, gas:.5, steer }
    const startX = p.x, startZ = p.z
    let distance = 0
    for (let i = 0; i < 120; i++) {
      assert.equal(drive(p, {steer:steer/.625, gas:.5, brake:0}, 1/60, hill), undefined)
      distance -= p.v/60
      for (const side of [-1, 1]) {
        const point = reverseTrack(steer, distance, side)
        assert.ok(Math.abs(point.x - (p.z-startZ + side*halfWidth*Math.cos(p.a))) < .0001)
        assert.ok(Math.abs(point.z - (startX+1.26-p.x + side*halfWidth*Math.sin(p.a))) < .0001)
      }
    }
  }
})

// Input durations are in 60 Hz ticks. Collect every event, including brief taps.
function run(p, ticks, { steer = 0, gas = 0, brake = 0 } = {}, subdivisions = 1) {
  const events = []
  for (let i = 0; i < ticks * subdivisions; i++) {
    const event = drive(p, { steer, gas, brake }, 1 / (60 * subdivisions), hill)
    if (event) events.push(event)
  }
  return events
}

// Use the center of the vehicle for parking-rule fixtures, independent of axle offset.
function pose(x, z = 5.05, a = 0, steer = 0.5) {
  const p = { ...spawn(0), z: 0, a, steer }
  const offset = center(p)
  return { ...p, x: x - offset.x, z: z - offset.z }
}

test('Union Street has continuous mapped curbs on both sides and a downhill profile', () => {
  assert.deepEqual(union.intersections.map(i => i.name), ['Taylor St', 'Mason St'])
  assert.equal(union.length, 147)
  assert.equal(union.profile.length, 12)
  for (const { x, y } of union.profile) assert.ok(Math.abs(hill.y(x) - y) < 0.001)
  assert.ok(hill.slope(65) < -0.1)
  assert.ok(Math.abs(hill.slope(union.length)) < 0.01)
  for (const side of [-1, 1]) {
    const zones = union.curbs.filter(k => k.side === side).sort((a, b) => a.x0 - b.x0)
    assert.ok(zones[0].x0 < 11 && zones.at(-1).x1 > 136)
    zones.forEach((zone, i) => {
      assert.ok(zone.x0 < zone.x1 && Math.abs(zone.z - curbZ(side)) < 0.2)
      if (i) assert.equal(zone.x0, zones[i - 1].x1)
    })
  }
})

for (const subdivisions of [1, 2]) {
  test(`drive from Taylor, reverse uphill and get Gary's badge at ${60 * subdivisions} Hz`, () => {
    const p = spawn()
    const play = (ticks, input) => assert.deepEqual(run(p, ticks, input, subdivisions), [])
    play(497, { gas: 1 })
    play(100, { brake: 1 })
    assert.equal(p.v, 0)
    p.gear = -1
    play(40, { steer: 1, brake: 1 })
    play(97, { steer: 1, gas: 1 })
    play(96, { steer: -1, gas: 1 })
    play(100, { steer: 1, brake: 1 })
    play(20, { brake: 1 }) // Stopped steering must stay put after releasing the key.
    assert.ok(Math.abs(center(p).x - 64.89) < 0.3)
    assert.equal(p.v, 0)
    assert.equal(p.bumps, 0)
    assert.equal(collision(p), null)
    const verdict = inspect(p, union)
    assert.deepEqual(verdict.issues, [])
    assert.equal(verdict.gary, true)
    // The expired notice is now a longer walk to 601 Union.
    assert.equal(verdict.walk, 4.8)
    assert.equal(verdict.points.walk, 291)
    assert.ok(verdict.success && verdict.score > 875 && verdict.score <= 891)
  })
}

test('braking holds the car on the hill, then it creeps downhill after a brief delay', () => {
  const p = spawn(64)
  run(p, 90, { gas: 1, brake: 1 })
  run(p, 12)
  assert.equal(p.x, 64)
  run(p, 80)
  assert.ok(p.x > 64.5 && p.v > 0)
  run(p, 90, { brake: 1 })
  assert.equal(p.v, 0)
  const stopped = p.x
  p.gear = -1
  run(p, 90, { gas: 1 })
  assert.ok(p.x < stopped && p.v < 0)
})

test('one low-speed contact counts once until the car backs away', () => {
  const p = { ...spawn(10.34), z: 5, v: 0.6, hold: 0, brake: 0 }
  assert.deepEqual(run(p, 120), ['car'])
  assert.equal(p.bumps, 1)
  assert.equal(collision(p), null)
  p.gear = -1
  run(p, 55, { gas: 1 })
  assert.equal(p.contact, null)
  assert.ok(p.x < 10)
})

test('a hard hit reports a crash without advancing into the other car', () => {
  const p = { ...spawn(10.34), z: 5, v: 4, hold: 0, brake: 0 }
  assert.deepEqual(run(p, 1), ['crash'])
  assert.equal(p.v, 0)
  assert.equal(p.bumps, 0)
  assert.equal(collision(p), null)
})

test('the body cannot drive through either end of the block or over a curb', () => {
  for (const gear of [1, -1]) {
    const p = { ...spawn(gear === 1 ? 134 : 4), gear }
    const events = run(p, 240, { gas: 1 })
    assert.equal(events[0], 'end')
    assert.ok(bounds(p).x0 >= -0.5 && bounds(p).x1 <= 140)
    assert.equal(collision(p), null)
    const side = pose(65, curbZ(gear) - gear * 2.3, gear * Math.PI / 2)
    assert.deepEqual(run(side, 90, { gas: 1 }), ['curb'])
    assert.ok(side.touch.speed>0)
    assert.equal(collision(side), null)
  }
})

test('active permit tows, future permit parks and expired permit gives the badge', () => {
  const active = inspect(pose(25.14), union)
  assert.equal(active.title, 'Towed.')
  assert.ok(active.issues.includes('Active moving permit'))
  assert.equal(active.score, 0)
  const future = inspect(pose(93.35), union)
  const expired = inspect(pose(64.89), union)
  assert.ok(future.success && !future.gary)
  assert.ok(expired.success && expired.gary)
  assert.ok(future.walk < expired.walk && future.score > expired.score)
  const stressed = inspect({ ...pose(64.89), bumps: 1, honks: 1, time: 60 }, union)
  assert.ok(stressed.success && stressed.score < expired.score)
})

test('18 inches is inclusive, one extra millimeter loses the badge and score', () => {
  const limit = curbZ(1) - halfWidth - 0.4572
  const legal = inspect(pose(64.89, limit), union)
  assert.ok(legal.success && legal.inches === 18)
  const tooFar = inspect(pose(64.89, limit - 0.001), union)
  assert.ok(tooFar.issues.includes('More than 18 inches from the curb'))
  assert.ok(tooFar.inches > 18)
  assert.equal(tooFar.gary, false)
  assert.equal(tooFar.score, 0)
})

test('illegal finishes identify the reason, including partial and full driveway blocks', () => {
  for (const [p, issue, title = 'Ticketed.'] of [
    [pose(7), 'Blocking the intersection'],
    [pose(42), 'Blocking a driveway'],
    [pose(47), 'Blocking a driveway', 'Towed.'],
    [pose(122), 'Red curb · transit stop'],
    [pose(130), 'Red curb · no parking'],
    [pose(65, 4.9, 0.112), 'Not parallel with the curb'],
    [pose(65, 5.05, Math.PI), 'Facing against traffic'],
    [pose(65, 5.05, 0, 0), 'Turn wheels toward the curb downhill'],
    [pose(32, -6.37, Math.PI, 0.5), 'Turn wheels away from the curb uphill'],
  ]) {
    assert.equal(collision(p), null)
    const result = inspect(p, union)
    assert.equal(result.title, title)
    assert.ok(result.issues.includes(issue), issue)
    assert.equal(result.score, 0)
    assert.equal(result.gary, false)
  }
})

test('uphill with a right-hand curb, steering left clears only the wheel citation', () => {
  const issues = ['Blocking a driveway', 'More than 18 inches from the curb']
  const wheelIssue = 'Turn wheels away from the curb uphill'
  const p = pose(32, -5.9, Math.PI, -0.5)
  assert.equal(collision(p), null)
  const report = inspect(p, union)
  assert.equal(report.title, 'Ticketed.')
  assert.deepEqual(report.issues, issues)
  for (const steer of [0, 0.5]) {
    assert.deepEqual(inspect({ ...p, steer }, union).issues, [...issues, wheelIssue])
  }
})
