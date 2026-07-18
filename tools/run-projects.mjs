import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
const projectsRoot = path.join(root, 'projects');
const projects = fs.readdirSync(projectsRoot)
  .filter((name) => fs.existsSync(path.join(projectsRoot, name, 'package.json')))
  .sort();

const command = process.argv[2] ?? 'list';

if (command === 'list') {
  projects.forEach((project) => console.log(project));
  process.exit(0);
}

if (command !== 'check') {
  console.error(`Unknown command: ${command}`);
  process.exit(1);
}

for (const project of projects) {
  const cwd = path.join(projectsRoot, project);
  console.log(`\n==> ${project}`);
  const result = spawnSync('npm', ['run', 'check'], {cwd, stdio: 'inherit'});
  if (result.status !== 0) process.exit(result.status ?? 1);
}
