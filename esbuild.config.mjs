import esbuild from 'esbuild';
import { builtinModules } from 'node:module';

const mode = process.argv[2];
const prod = mode === 'production';

if (mode === 'demo') {
  await esbuild.build({
    entryPoints: ['demo/demo.ts'],
    outfile: 'demo/demo.js',
    bundle: true,
    format: 'iife',
    target: 'es2022',
    logLevel: 'info',
  });
} else {
  const ctx = await esbuild.context({
    entryPoints: ['src/main.ts'],
    outfile: 'main.js',
    bundle: true,
    format: 'cjs',
    target: 'es2022',
    logLevel: 'info',
    sourcemap: prod ? false : 'inline',
    treeShaking: true,
    external: ['obsidian', 'electron', '@codemirror/*', '@lezer/*', ...builtinModules],
  });
  if (prod) {
    await ctx.rebuild();
    await ctx.dispose();
  } else {
    await ctx.watch();
  }
}
