import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve, relative, isAbsolute, sep } from 'node:path'
import { buildDossier } from './vendor/makefun-game.ts'

const output = resolve(process.env.MAKEFUN_OUTPUT_DIR || process.argv[2] || '/output')
const root = import.meta.dirname
for (const source of [join(root,'game'),join(root,'screenshots')]) {
  const path = relative(source,output)
  if (!isAbsolute(path) && path !== '..' && !path.startsWith('..'+sep)) {
    throw new Error('Choose an output directory outside game and screenshots.')
  }
}
if (output === root) throw new Error('The output directory must differ from the source.')
mkdirSync(output, { recursive: true })
for (const folder of ['game', 'screenshots']) {
  cpSync(join(root, folder), join(output, folder), { recursive: true })
}
const dossier = buildDossier(output, {
  text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993, game_max_bytes: 50331648, game_path_max_bytes: 1000
})
if (dossier.byteLength > 1572864) throw new Error('Dossier exceeds 1.5 MiB')
const destination = join(output, 'dossier.json')
writeFileSync(destination, dossier)
if (!readFileSync(destination).equals(dossier)) throw new Error('Dossier verification failed')
