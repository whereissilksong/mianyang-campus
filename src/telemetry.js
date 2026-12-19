import { places, unit } from './places.js'

const buildings = places.filter(p => p.parts.length && p.type!=='gate' && !['south', 'annex','hillshop','staff'].includes(p.id))
const ids = new Set([...buildings.map(p => p.id),'staff']) // Legacy snapshots may contain the former staff channel.
const oneDecimal = n => Math.round(n * 10) / 10

// Illustrative profiles only. The power scale uses the model footprints and storeys,
// with no claim about measured areas, actual schedules or equipment ratings.
function loadFactor(p, hour) {
  if (p.id === 'ship' || p.id === 'canteen') {
    return [6, 7, 11, 12, 17, 18].includes(hour) ? 1.3 : hour >= 5 && hour < 20 ? .45 : .1
  }
  if (p.type === 'life' && !['service','clinic'].includes(p.id)) {
    return hour >= 20 || hour === 6 ? .95 : hour < 6 ? .38 : hour === 13 ? .55 : .19
  }
  if (p.type === 'sport') return hour >= 8 && hour < 20 ? .8 : p.id === 'pool' ? .48 : .12
  const closing = ['hui','service','clinic'].includes(p.id) ? 18 : 22
  return hour < 7 || hour >= closing ? .08 : hour === 12 || hour === 13 ? .43 : .93
}

export function simulate(hour) {
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) throw new Error('模拟时刻必须是 0 到 23 的整数。')
  const day = Math.cos((hour - 15) * Math.PI / 12)
  const readings = buildings.map((p, i) => {
    const area = p.parts.reduce((sum, part) => sum + part[2] * part[3] * part[5] * unit ** 2, 0)
    const wave = Math.sin(i * 2.7 + hour * Math.PI / 6)
    const pool = p.id === 'pool'
    return {
      id: p.id,
      kw: oneDecimal((4 + area * .009) * loadFactor(p, hour) * (1 + .08 * wave)),
      temp: oneDecimal((pool ? 27 : 23) + 2.2 * day + wave),
      rh: oneDecimal((pool ? 69 : 54) - 6 * day + 3 * wave)
    }
  })
  return { timestamp: null, readings }
}

function exactFields(value, keys) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    && Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key))
}

function validTime(value) {
  if (typeof value !== 'string') return false
  // Require an explicit offset. Date.parse alone accepts e.g. 31 February.
  const match = /^(\d{4})-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z|[+-](?:(?:0\d|1[0-3]):[0-5]\d|14:00))$/.exec(value)
  if (!match || !Number.isFinite(Date.parse(value))) return false
  const [, year, month, date] = match.map(Number)
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
  return date <= [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1]
}

export function parseSnapshot(jsonText) {
  let data
  try {
    data = JSON.parse(jsonText.replace(/^\uFEFF/, ''))
  } catch {
    throw new Error('无法解析 JSON，请检查文件编码、引号和逗号。')
  }
  if (!exactFields(data, ['timestamp', 'readings'])) {
    throw new Error('文件顶层应为仅包含 timestamp 和 readings 的对象。')
  }
  if (!validTime(data.timestamp)) {
    throw new Error('timestamp 应为带时区的有效日期时间，例如 2026-05-20T14:00:00+08:00。')
  }
  if (!Array.isArray(data.readings) || data.readings.length < 1 || data.readings.length > ids.size) {
    throw new Error(`readings 应为数组，包含 1 至 ${ids.size} 条监测记录。`)
  }
  const seen = new Set()
  data.readings.forEach((r, index) => {
    const label = `第 ${index + 1} 条记录`
    if (!exactFields(r, ['id', 'kw', 'temp', 'rh'])) {
      throw new Error(`${label}应且仅应包含 id、kw、temp 和 rh。`)
    }
    if (!ids.has(r.id)) throw new Error(`${label}的 id 不在可监测建筑清单中。`)
    if (seen.has(r.id)) throw new Error(`${label}的建筑编号 ${r.id} 重复。`)
    seen.add(r.id)
    for (const [field, min, max, unitName] of [['kw', 0, 10000, 'kW'], ['temp', -50, 70, '℃'], ['rh', 0, 100, '%']]) {
      if (!Number.isFinite(r[field]) || r[field] < min || r[field] > max) {
        throw new Error(`${label}的 ${field} 应为 ${min} 至 ${max} ${unitName} 的数值。`)
      }
    }
  })
  data.readings=data.readings.filter(r=>r.id!=='staff')
  if(!data.readings.length)throw new Error('家属区在校外，快照中没有校内点位。')
  return data
}

export function exampleText() {
  const readings = simulate(14).readings.filter(r => ['yuanzhi', 'ship', 'gym', 'dorm1', 'xiang'].includes(r.id))
  return JSON.stringify({ timestamp: '2026-05-20T14:00:00+08:00', readings }, null, 2)
}
