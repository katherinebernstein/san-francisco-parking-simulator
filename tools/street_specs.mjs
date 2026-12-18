// Export the same signed grades and directions that the driving model uses.
// Run with Node after refreshing neighborhood_data.py, or offline at any time.
import assert from 'node:assert/strict'
import {readFileSync, writeFileSync} from 'node:fs'
import {chapterData} from '../src/destination.js'
import {createDistrict} from '../src/district.js'

const data = name => new URL('../public/data/' + name, import.meta.url)
const read = name => JSON.parse(readFileSync(data(name + '.json'), 'utf8'))
const union = read('union'), original = read('district'), maps = read('neighborhoods')
const suffixes = {Grant:' Ave', Pacific:' Ave', 'San Jose':' Ave', Broadway:'',
  Waverly:' Pl', Sproule:' Ln', Codman:' Pl'}
const street = name => name + (suffixes[name] ?? ' St')
const compass = (vertical, dir) => vertical ? (dir > 0 ? 'South' : 'North') : (dir > 0 ? 'East' : 'West')
const direction = (vertical, dir) => dir ? compass(vertical, dir) + 'bound' : 'Two-way'
const key = p => p.x + ',' + p.z
const rows = []

// Check the assembled network, including the original Taylor–Mason data.
function verify(lanes) {
  const back = new Map(lanes.map(lane => [lane, []]))
  for (const lane of lanes) {
    for (const {lane: next} of lane.options) {
      assert.deepEqual(next.from, lane.to)
      assert.equal(lane.block.y(lane.dir === 1 ? lane.block.length : 0),
        next.block.y(next.dir === 1 ? 0 : next.block.length))
      back.get(next).push(lane)
    }
  }
  for (const exits of [l => l.options.map(o => o.lane), l => back.get(l)]) {
    const seen = new Set([lanes[0]])
    for (const lane of seen) for (const next of exits(lane)) seen.add(next)
    assert.equal(seen.size, lanes.length, 'Every lane must have a trip out and back')
  }
}

for (const id of Object.keys(maps).map(Number)) {
  const chapter = chapterData(id, maps)
  const {blocks, lanes} = createDistrict(union, original, chapter)
  verify(lanes)
  const corners = new Map()
  for (const b of blocks) {
    for (const {from} of b.lanes) {
      const q = key(from)
      if (!corners.has(q)) corners.set(q, new Set())
      corners.get(q).add(b.name)
    }
  }
  for (const b of blocks) {
    const {length, name, vertical, oneWay} = b
    const dir = oneWay || 1
    const {from, to} = b.lanes[dir > 0 ? 0 : 1]
    const cross = q => [...corners.get(key(q))].filter(s => s !== name).map(street).sort().join(' / ')
    const start = cross(from) || street(dir > 0 ? b.fromStreet : b.toStreet)
    const end = cross(to) || street(dir > 0 ? b.toStreet : b.fromStreet)
    assert(start && end)
    const h0 = b.y(dir > 0 ? 0 : length), h1 = b.y(dir > 0 ? length : 0)
    let peak = 0
    for (let i = 0; i <= length * 20; i++) {
      const grade = b.slope(i / 20) * dir
      assert(Number.isFinite(grade))
      if (Math.abs(grade) > Math.abs(peak)) peak = grade
    }
    const legacyClosure = b.legacy && b.x === 441 && ['Green', 'Filbert'].includes(name)
    const source = legacyClosure ? 0 : b.sourceOneWay ?? oneWay
    const closed = source !== oneWay ? compass(vertical, -dir) + 'bound closed in game' : ''
    const first = b.legacy && b.index === 0
    const counts = b.nodeCounts ?? [1, 1]
    const method = n => n === 1 ? 'LiDAR node' : 'Mean of ' + n + ' LiDAR nodes'
    rows.push({
      chapter:id, neighborhood:chapter.neighborhood, block_index:b.index, street:street(name),
      from_street:start, to_street:end, distance_m:length, grade_heading:compass(vertical, dir),
      mean_grade_pct:((h1 - h0) / length * 100).toFixed(2),
      signed_peak_grade_pct:(peak * 100).toFixed(2),
      from_sfcd_m:(h0 + chapter.originSfcdM).toFixed(3),
      to_sfcd_m:(h1 + chapter.originSfcdM).toFixed(3),
      from_source:method(counts[dir > 0 ? 0 : 1]), to_source:method(counts[dir > 0 ? 1 : 0]),
      grade_source:first ? 'Estimated from nodes and contour crossings' :
        b.profile ? 'Estimated from nodes and smoothed contours' : 'Estimated between nodes',
      centerline_direction:direction(vertical, source), game_direction:direction(vertical, oneWay),
      closure_change:closed, centerline_ids:first ? union.cnn : b.cnn.join(' ')
    })
  }
  console.log(chapter.neighborhood, blocks.length, 'blocks,', lanes.length, 'connected lanes')
}

const escape = value => /[",\r\n]/.test(value) ? '"' + String(value).replaceAll('"', '""') + '"' : value
const csv = [Object.keys(rows[0]), ...rows.map(Object.values)].map(row => row.map(escape).join(','))
writeFileSync(data('street-specs.csv'), csv.join('\r\n') + '\r\n')
console.log(rows.length, 'blocks,', rows.reduce((sum, b) => sum + b.distance_m, 0), 'm')
