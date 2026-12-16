import { cpSync } from 'node:fs';

for (const name of ['socialfanout.svg', 'socialfanout.dark.svg', 'SocialFanout.node.json']) {
	cpSync('nodes/SocialFanout/' + name, 'dist/nodes/SocialFanout/' + name);
}
