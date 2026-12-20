// @ts-check
import netlify from '@astrojs/netlify';
import sitemap from '@astrojs/sitemap';
import Biome from '@playform/format';
import playformInline from '@playform/inline';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import astroCompress from 'astro-compress';
import astroCompressor from 'astro-compressor';
import purgecss from 'astro-purgecss';
import astroRobotsTxt from 'astro-robots-txt';

interface COMMAND_ENV {
	NETLIFY?: 'enabled' | 'disabled';
	ROBOTS?: 'on' | 'off';
}

const netlifyAdapter =
	(
		process.env as {
			NETLIFY: string;
		}
	).NETLIFY !== 'disabled'
		? {
				adapter: netlify({
					includeFiles: [
						'./src/data/**/*.json',
					],
					excludeFiles: [
						'/node_modules/**/*',
						'./node_modules/**/*',
						'./packages/**/*',
						'./.astro/**/*',
						'./.netlify/**/*',
						'./src/**/*.test.js',
						'./public/*',
						'/styles/global.css',
						'./**/*.ts',
					],
				}),
			}
		: {};

const robots =
	(process.env as unknown as COMMAND_ENV).ROBOTS === 'on'
		? [
				astroRobotsTxt(),
			]
		: [];

// https://astro.build/config
export default defineConfig({
	site: 'https://easyjobfill.com',
	...netlifyAdapter,
	prefetch: true,
	integrations: [
		sitemap(),
		...robots,
		purgecss(),
		playformInline(),
		Biome(),
		// astroCompress(),
		// astroCompressor(),
	],
	vite: {
		plugins: [
			tailwindcss(),
		],
	},
  base: "/landing"
});
