// Đóng gói logic.js thành may.js (ES module) cho Edge Function. Chạy: node supabase/xay-api.js
// Mỗi lần gọi API tạo một "máy" mới (taoMay), nên các yêu cầu chạy cùng lúc không dùng chung bộ nhớ.
const fs = require('fs'), p = require('path');
const src = fs.readFileSync(p.join(__dirname, 'functions/api/logic.js'), 'utf8');
fs.writeFileSync(p.join(__dirname, 'functions/api/may.js'),
  '// TỆP TỰ SINH từ logic.js bằng xay-api.js, đừng sửa tay.\n/* eslint-disable */\nexport function taoMay(nen) {\n' + src + '\nreturn { xuLy: xuLy, API: API };\n}\n');
console.log('Đã tạo may.js');
