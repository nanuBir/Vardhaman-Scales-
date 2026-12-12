// Comprehensive ES Module Import & Export Verifier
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
    } else if (file.endsWith('.js') && !file.includes('check-imports') && !file.includes('check-exports')) {
      results.push(file);
    }
  });
  return results;
}

const jsFiles = walk('.');
let errors = 0;

// Map to store exported names per file
const exportsMap = {};

jsFiles.forEach(file => {
  const content = fs.readFileSync(file, 'utf8');
  const exportedNames = new Set();

  // Match export function name
  const fnMatches = content.matchAll(/export\s+function\s+([a-zA-Z0-9_$]+)/g);
  for (const m of fnMatches) exportedNames.add(m[1]);

  // Match export const/let/var name
  const varMatches = content.matchAll(/export\s+(?:const|let|var)\s+([a-zA-Z0-9_$]+)/g);
  for (const m of varMatches) exportedNames.add(m[1]);

  // Match export class name
  const classMatches = content.matchAll(/export\s+class\s+([a-zA-Z0-9_$]+)/g);
  for (const m of classMatches) exportedNames.add(m[1]);

  // Match export { a, b as c }
  const blockMatches = content.matchAll(/export\s+\{([^}]+)\}/g);
  for (const m of blockMatches) {
    m[1].split(',').forEach(item => {
      const parts = item.trim().split(/\s+as\s+/);
      const name = parts[parts.length - 1].trim();
      if (name) exportedNames.add(name);
    });
  }

  exportsMap[path.resolve(file)] = exportedNames;
});

// Now verify imports
jsFiles.forEach(file => {
  const content = fs.readFileSync(file, 'utf8');
  const importRegex = /import\s+(?:([a-zA-Z0-9_$]+)|\*\s+as\s+([a-zA-Z0-9_$]+)|\{([^}]+)\})\s+from\s+["'](\..*?)["']/g;
  let match;
  while ((match = importRegex.exec(content)) !== null) {
    const defaultImport = match[1];
    const namespaceImport = match[2];
    const namedImportsStr = match[3];
    const importPath = match[4];

    const currentDir = path.dirname(file);
    const targetPath = path.resolve(currentDir, importPath);

    if (!fs.existsSync(targetPath)) {
      console.error(`❌ [BROKEN FILE] In ${file}: import from "${importPath}" -> file does not exist.`);
      errors++;
      continue;
    }

    if (namedImportsStr) {
      const targetExports = exportsMap[targetPath] || new Set();
      const names = namedImportsStr.split(',').map(n => n.trim().split(/\s+as\s+/)[0].trim());
      names.forEach(name => {
        if (name && !targetExports.has(name)) {
          console.error(`❌ [MISSING EXPORT] In ${file}: imported "${name}" from "${importPath}", but "${name}" is not exported by ${targetPath}! Available: [${Array.from(targetExports).join(', ')}]`);
          errors++;
        }
      });
    }
  }
});

if (errors === 0) {
  console.log("✅ All ES module imports and exports verified successfully!");
} else {
  console.error(`❌ Found ${errors} import/export errors.`);
  process.exit(1);
}
