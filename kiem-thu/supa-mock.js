// Giả lập Supabase (bảng trong bộ nhớ) để chạy logic.js trong Node, cùng giao diện với gas-mock.js cũ.
// Bản chạy thử bỏ async/await (nền đồng bộ) để các bài kiểm tra cũ gọi env.goi() như trước.
const crypto = require('crypto');
const fs = require('fs');
const LOGIC = require('path').join(__dirname, '../supabase/functions/api/logic.js');

function taoMoiTruong(opts = {}) {
  let src = fs.readFileSync(LOGIC, 'utf8').replace(/\basync function\b/g, 'function').replace(/\bawait /g, '');
  const tao = new Function('nen', src + '\nif (nen.gioThu) { bayGio_ = function () { return nen.gioThu; }; homNay_ = function () { return nen.gioThu.slice(0, 10); }; }' + '\nreturn { xuLy: xuLy, chay: function (c) { napBang_(nen.nap(Object.keys(BANG))); var k = eval(c); var g = _ghi; _ghi = []; nen.ghi(g.map(function (x) { if (x.loai !== "them") return x; var h = Object.assign({}, x.hang); delete h._dong; return { loai: "them", ten: x.ten, hang: h }; })); return k; }, BANG: BANG };');
  const db = {}, soId = {};
  const props = Object.assign({ KHOA_BI_MAT: 'khoa-thu-' + Math.random() }, opts.props || {});
  const github = {}, githubTho = {}, fetches = [], anh = {}, day = [];
  const nen = {
    get gioThu() { return opts.gio; }, // đặt giờ giả để thử: opts.gio = '2027-01-03T07:30:00'
    nap: (ds) => Object.fromEntries(ds.map(t => [t, (db[t] || []).map(r => Object.assign({}, r))])),
    ghi: (thayDoi) => {
      thayDoi.forEach(g => {
        db[g.ten] = db[g.ten] || [];
        if (g.loai === 'them') { soId[g.ten] = (soId[g.ten] || 0) + 1; db[g.ten].push(Object.assign({ id: soId[g.ten] }, g.hang)); }
        if (g.loai === 'sua') { const r = db[g.ten].find(x => x.id === g.id); if (!r) throw new Error('sua: khong co dong ' + g.id); Object.assign(r, g.doi); }
        if (g.loai === 'xoa') db[g.ten] = db[g.ten].filter(x => x.id !== g.id);
      });
    },
    luuAnh: (p, b64, loai) => { anh[p] = b64.length; },
    linkAnh: (ds) => ds.filter(p => anh[p]).map(p => 'https://anh.test/' + p),
    xoaAnh: (ds) => { ds.forEach(p => delete anh[p]); },
    bien: (k) => props[k] || '',
    hmac: (s, k) => crypto.createHmac('sha256', k).update(s, 'utf8').digest('base64url'),
    b64: (s) => Buffer.from(s, 'utf8').toString('base64url'),
    b64giai: (s) => Buffer.from(s, 'base64url').toString('utf8'),
    b64utf8: (s) => Buffer.from(s, 'utf8').toString('base64'),
    uuid: () => crypto.randomUUID(),
    khoaDay: () => 'khoa-cong', diaChiDay: (u) => /^https:\/\/fcm\.googleapis\.com\//.test(u), day: (dk, nd) => { day.push({ dk, nd }); return opts.maDay || 201; },
    fetch: (url, o = {}) => {
      fetches.push({ url, o });
      const path = url.split('/contents/')[1];
      if ((o.method || 'GET') === 'GET') return { status: github[path] ? 200 : 404, json: () => ({ sha: 'abc' }), text: () => '' };
      githubTho[path] = Buffer.from(JSON.parse(o.body).content, 'base64');
      github[path] = githubTho[path].toString('utf8');
      return { status: 201, json: () => ({}), text: () => '{}' };
    }
  };
  const BANG = tao(nen).BANG;
  // env.sheets.X._data: [tiêu đề, ...dòng] như Sheet, để bài kiểm tra cũ đếm dòng
  const sheets = new Proxy({}, { get: (_, t) => ({ get _data() { return [BANG[t]].concat((db[t] || []).map(r => BANG[t].map(c => r[c]))); } }) });
  return {
    db, props, github, githubTho, fetches, sheets, anh, day,
    goi: (hanh_dong, du) => tao(nen).xuLy(Object.assign({ hanh_dong }, du || {})),
    chay: (code) => tao(nen).chay(code)
  };
}
module.exports = { taoMoiTruong };
