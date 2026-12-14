import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

const SKIPPED = new Set(['ee/packages/abac', 'packages/apps']);
const only = process.env.LAND_PACKAGES ? new Set(process.env.LAND_PACKAGES.split(',')) : undefined;

for (const root of ['packages', 'ee/packages']) {
	for (const dir of readdirSync(root).sort()) {
		const workspace = path.posix.join(root, dir);
		const manifest = path.join(workspace, 'package.json');
		if (SKIPPED.has(workspace) || (only && !only.has(workspace)) || !existsSync(manifest)) continue;
		const { name, scripts = {} } = JSON.parse(readFileSync(manifest, 'utf8'));
		if (!scripts.testunit) continue;
		const jest = /(^|\s)jest$/.test(scripts.testunit) ? ' --maxWorkers=2' : '';
		console.log(`${workspace.replace(/\//g, '-')}: HOME=$(mktemp -d /tmp/land-home.XXXXXX) TMPDIR=$(mktemp -d /tmp/land-tmp.XXXXXX) yarn workspace ${name} testunit${jest}`);
	}
}
