// Verification script for ES module imports
const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else if (file.endsWith('.js')) {
      results.push(file);
    }
  });
  return results;
}

const jsFiles = walk('.');
let errors = 0;

jsFiles.forEach(file => {
  const content = fs.readFileSync(file, 'utf8');
  const importRegex = /import\s+.*?from\s+["'](\..*?)["']/g;
  let match;
  while ((match = importRegex.exec(content)) !== null) {
    const importPath = match[1];
    const currentDir = path.dirname(file);
    const targetPath = path.resolve(currentDir, importPath);
    if (!fs.existsSync(targetPath)) {
      console.error(`❌ Broken import in ${file}: "${importPath}" (resolved to ${targetPath}) does not exist!`);
      errors++;
    }
  }
});

if (errors === 0) {
  console.log("✅ All relative ES module imports verified successfully!");
} else {
  console.error(`❌ Found ${errors} broken imports.`);
  process.exit(1);
}
