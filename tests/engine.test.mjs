import test from 'node:test';
import assert from 'node:assert/strict';
import WT from '../engine.js';

// Independent answer key for the two fictional shifts. Changing the scenarios
// requires reviewing business decisions here, not regenerating them via grade().
const keys = [
  ['DH101', 'DH105', 'DH109', 'DH111'],
  ['DH101', 'DH109', 'DH111'],
  ['DH102', 'DH112'],
  ['DH107', 'DH112'],
  ['DH204', 'DH206']
];
const ids = rows => rows.map(r => r.id);

for (const [index, key] of keys.entries()) {
  const task = index + 1;
  test('Nhiệm vụ ' + task + ' · mọi tổ hợp đánh dấu có đúng mã, F1 và kết luận', () => {
    const all = ids(WT.orders(task));
    assert.equal(all.length, 12);
    assert.equal(new Set(all).size, all.length);
    assert.ok(key.every(id => all.includes(id)));
    for (let mask = 0; mask < 2 ** all.length; mask++) {
      const chosen = all.filter((_, bit) => mask & (1 << bit));
      const out = WT.grade(task, chosen);
      const hits = key.filter(id => chosen.includes(id));
      const extra = chosen.filter(id => !key.includes(id));
      const missed = key.filter(id => !chosen.includes(id));
      assert.deepEqual(out.correct, hits);
      assert.deepEqual(ids(out.extra), extra);
      assert.deepEqual(ids(out.missing), missed);
      assert.equal(out.f1, (2 * hits.length) / (chosen.length + key.length));
      assert.equal(out.pass, !extra.length && !missed.length);
    }
  });
}

function exclusion(task, id) {
  const out = WT.grade(task, [id]);
  assert.deepEqual(ids(out.extra), [id]);
  return out.extra[0].reason;
}

test('Gọi khách trước và sau khi ghép nhật ký là hai quyết định khác nhau', () => {
  assert.match(exclusion(1, 'DH106'), /14:00.*chưa quá hạn/);
  assert.match(exclusion(1, 'DH103'), /14:30/);
  assert.match(exclusion(1, 'DH104'), /hủy/);
  assert.match(exclusion(1, 'DH108'), /hoàn/);
  assert.match(exclusion(1, 'DH102'), /nhận lúc 12:46/);
  assert.deepEqual(WT.grade(1, ['DH105']).correct, ['DH105']);
  assert.match(exclusion(2, 'DH105'), /gọi trùng/);
  assert.match(WT.grade(2, []).missing[0].reason, /chưa gọi/);
});

test('Đã giao bằng giờ hẹn và trả trước không làm phát sinh nhắc sai', () => {
  assert.match(exclusion(3, 'DH107'), /12:15.*12:15/);
  assert.match(exclusion(3, 'DH101'), /chưa có lần giao/i);
  assert.match(WT.grade(3, []).missing[0].reason, /12:46.*11:45/);
  assert.match(exclusion(4, 'DH102'), /trả trước/);
  assert.match(exclusion(4, 'DH110'), /đã chuyển/);
  assert.match(exclusion(4, 'DH101'), /chưa giao/i);
});

test('Cuối ca chỉ xếp hạng khách hợp lệ, chưa gọi, quá hẹn trước 16 giờ', () => {
  assert.match(exclusion(5, 'DH205'), /16:00.*chưa quá hạn/);
  assert.match(exclusion(5, 'DH211'), /gọi trùng/);
  assert.match(exclusion(5, 'DH208'), /lâu hơn/);
  assert.match(exclusion(5, 'DH202'), /lâu hơn/);
  assert.match(exclusion(5, 'DH203'), /nhận lúc/);
  assert.match(exclusion(5, 'DH207'), /hủy/);
  assert.match(exclusion(5, 'DH209'), /hoàn/);
});

test('Làm lại giữ nguyên dữ liệu, mọi lỗi trả về có lý do, mã trùng chỉ tính một lần', () => {
  for (const [index, key] of keys.entries()) {
    const task = index + 1;
    const rows = WT.orders(task);
    const errors = [...WT.grade(task, []).missing, ...WT.grade(task, ids(rows)).extra];
    assert.equal(errors.length, rows.length);
    assert.ok(errors.every(e => e.reason.trim() && !/undefined|NaN|null/.test(e.reason)));
    const before = WT.grade(task, key);
    rows[0].id = 'EDIT';
    assert.notEqual(WT.orders(task)[0].id, 'EDIT');
    assert.deepEqual(WT.grade(task, [...key, key[0]].reverse()), before);
    assert.equal(before.pass, true);
  }
});

test('Từ chối mã ngoài ca và chỉ số nhiệm vụ không hợp lệ', () => {
  for (const task of [0, 6, -1, 1.5, '2', NaN]) {
    assert.throws(() => WT.grade(task, []), RangeError);
  }
  assert.throws(() => WT.grade(1, ['DH204']), /unknown_id/);
  assert.throws(() => WT.grade(5, ['DH101']), /unknown_id/);
  assert.throws(() => WT.grade(3, ['DH102', 'DH999']), /unknown_id/);
});

test('Mọi câu hỏi mẫu giữ đúng đáp án theo từng vai và nhiệm vụ, kể cả Unicode tổ hợp', () => {
  for (let task = 1; task <= keys.length; task++) {
    for (const role of ['lead', 'ops', 'care']) {
      const options = WT.prompts(task, role);
      assert.ok(options.length >= 2);
      for (const item of options) {
        assert.ok(item.q.trim() && item.a.trim());
        assert.doesNotMatch(item.a, /DH\d+/);
        assert.deepEqual(WT.ask(task, role, item.q.normalize('NFD').toUpperCase()), item);
      }
      for (const message of ['', '  ', 'xyz', 'Lịch chiếu phim?']) {
        assert.equal(WT.ask(task, role, message), null);
      }
    }
  }
  assert.deepEqual(WT.prompts(0, 'lead'), []);
  assert.equal(WT.ask(3, 'unknown', 'giao'), null);
});

test('Ghép câu hỏi tự viết đúng với quy tắc từng bài, có và không có dấu', () => {
  assert.match(WT.ask(1, 'ops', 'trang thai nao hop le')?.a, /Chờ lấy.*Đang giao/);
  assert.match(WT.ask(2, 'care', 'Có gọi trùng không?')?.a, /loại/);
  assert.match(WT.ask(3, 'ops', 'Tinh tre the nao')?.a, /giao sau giờ hẹn/);
  assert.match(WT.ask(4, 'lead', 'COD la gi')?.a, /thu tiền hộ/);
  assert.match(WT.ask(5, 'care', 'Em chọn ưu tiên theo gì?')?.a, /lâu nhất/);
});

test('Cụm “đã quá hạn” hỏi về mốc giờ dù bắt đầu bằng “đơn nào”', () => {
  assert.match(WT.ask(1, 'ops', 'Đơn nào đã quá hạn?')?.a, /14:00/);
});

test('Cụm “thời gian chờ” hỏi cách tính số phút còn chờ', () => {
  assert.match(WT.ask(5, 'ops', 'Đo thời gian chờ ra sao?')?.a, /trừ giờ hẹn/);
});

test('Bài 3 phân biệt giao đúng hẹn với trạng thái chưa giao', () => {
  for (const q of ['Bưu kiện tới đúng phút đã hứa có bị coi là vi phạm cam kết không?', 'Giao dung hen thi sao?', 'Đến đúng lúc hẹn có tính không?']) {
    assert.match(WT.ask(3, 'ops', q)?.a, /giao sau giờ hẹn/);
  }
  assert.match(WT.ask(3, 'ops', 'Đơn chưa giao có tính không?')?.a, /Chỉ xét trạng thái/);
});
