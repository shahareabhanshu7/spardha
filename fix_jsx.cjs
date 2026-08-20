const fs = require('fs');
let code = fs.readFileSync('src/components/common/UserProfileModal.tsx', 'utf8');
let lines = code.split('\n');

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  if (line.match(/^\s*<\/div>\s*$/)) {
    // check if it's supposed to be an auto-closed tag
    let j = i - 1;
    let prevLine = lines[j];
    if (prevLine && prevLine.trim().endsWith('"') || prevLine.trim().endsWith('}') || prevLine.trim().endsWith(')')) {
      // look backwards up to 10 lines to find the opening tag
      for (let k = j; k > Math.max(0, j - 15); k--) {
        if (lines[k].includes('<img') || lines[k].includes('<input') || lines[k].includes('<TicketModal')) {
          // This div is actually the closing of img or input
          lines[i] = line.replace('</div>', '/>');
          break;
        }
        if (lines[k].includes('<div') || lines[k].includes('<span') || lines[k].includes('<button') || lines[k].includes('<form')) {
          break; // Stop if we hit a different opening tag
        }
      }
    }
  }
}

fs.writeFileSync('src/components/common/UserProfileModal.tsx', lines.join('\n'));
