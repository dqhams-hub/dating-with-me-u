import test from 'node:test';
import assert from 'node:assert/strict';
import {
  decodePlan,
  describePlan,
  emptyPlan,
  encodePlan,
  FOODS,
  planError,
  scheduleError,
  setVibe,
  SIGNALS,
  TIMES,
  validDate,
  VIBES,
} from '../lib/date-model.ts';
const date = '2030-09-08';
const complete = () => ({
  ...emptyPlan(),
  date,
  time: '18:00',
  signals: ['明天', '夜一点也行'],
  vibe: '吃点好吃的',
  food: '日料',
});
test('时间范围含两端，半小时粒度不超出20点', () => {
  assert.equal(TIMES[0], '12:00');
  assert.equal(TIMES.at(-1), '20:00');
  assert.equal(TIMES.length, 17);
  assert.equal(scheduleError({ ...complete(), time: '12:00' }, date), '');
  assert.equal(scheduleError({ ...complete(), time: '20:00' }, date), '');
  for (const time of ['11:30', '20:30', '24:00', ''])
    assert.ok(scheduleError({ ...complete(), time }, date));
});
test('拒绝无效日期和已过去的日期', () => {
  assert.equal(validDate('2030-02-30'), false);
  assert.equal(validDate('2030-13-02'), false);
  assert.equal(validDate('2032-02-29'), true);
  assert.ok(scheduleError({ ...complete(), date: '2029-01-01' }, date));
});
test('8个暗示、6种氛围、9种餐饮，保留组合暗示', () => {
  assert.equal(SIGNALS.length, 8);
  assert.equal(VIBES.length, 6);
  assert.equal(FOODS.length, 9);
  assert.equal(planError(complete(), date), '');
  assert.deepEqual(complete().signals, ['明天', '夜一点也行']);
  assert.equal(complete().time, '18:00');
});
test('非餐饮路线清除餐饮，结果不带旧菜单', () => {
  const walk = setVibe(complete(), '轻松散步');
  assert.equal(walk.food, '');
  assert.equal(planError(walk, date), '');
  assert.equal(describePlan(walk).includes('想吃：'), false);
  assert.ok(planError({ ...complete(), food: '' }, date));
});
test('所有非餐饮氛围均能独立完成', () => {
  for (const vibe of VIBES.filter((v) => v.name !== '吃点好吃的'))
    assert.equal(planError(setVibe(complete(), vibe.name), date), '');
});
test('未完成的步骤不能生成卡片', () => {
  assert.ok(planError(emptyPlan(), date));
  assert.ok(planError({ ...complete(), signals: [] }, date));
  assert.ok(planError({ ...complete(), vibe: '' }, date));
});
test('分享链接中文、全部暗示、各餐饮完整往返，历史卡片可打开', () => {
  for (const food of FOODS) {
    const p = { ...complete(), food: food.name, signals: [...SIGNALS] };
    assert.deepEqual(decodePlan(encodePlan(p)), p);
  }
  const old = { ...complete(), date: '2026-09-08' };
  assert.deepEqual(decodePlan(encodePlan(old)), old);
});
test('畸形分享参数不可注入页面，过长和未知字段值被拒绝', () => {
  for (const bad of [
    '',
    '!!!',
    'a'.repeat(2500),
    encodePlan({ ...complete(), food: '<script>alert(1)</script>' }),
    encodePlan({ ...complete(), signals: ['unknown'] }),
    encodePlan({ ...complete(), time: '22:00' }),
  ])
    assert.equal(decodePlan(bad), null);
});
