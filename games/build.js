// Assembles index.html (standalone page) and, with an output path argument, a single-file inline build.
const fs = require('fs'), path = require('path');
const rd = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const JS = ['funk.js', 'main.js', 'g1-disco.js', 'g2-run.js', 'g3-director.js', 'g4-lowrider.js'];
const head = `<meta name="claude:viewport-fit-sides" content="cover">
<title>Groove Arcade</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Noto+Sans+KR:wght@400;700&display=swap">`;
fs.writeFileSync(path.join(__dirname, 'index.html'),
  `<!doctype html>\n<html lang="ko">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n${head}\n<link rel="stylesheet" href="style.css">\n</head>\n<body>\n${rd('body.html')}${JS.map(f => `<script src="${f}"></script>`).join('\n')}\n</body>\n</html>\n`);
if (process.argv[2]) fs.writeFileSync(process.argv[2],
  `${head}\n<style>\n${rd('style.css')}</style>\n${rd('body.html')}${JS.map(f => `<script>\n${rd(f)}</script>`).join('\n')}\n`);
