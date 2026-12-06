import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const rootDir = process.cwd()
const distDir = path.join(rootDir, 'dist')
const shouldPush = process.argv.includes('--push')

const env = {
  ...process.env,
  VITE_BASE_PATH: process.env.VITE_BASE_PATH || '/dexsdigital/',
  VITE_SITE_URL: process.env.VITE_SITE_URL || 'https://mahesaalghifari.github.io/dexsdigital',
  VITE_ALLOW_INDEXING: process.env.VITE_ALLOW_INDEXING || 'false',
}

function run(cmd, args, extraEnv = {}) {
  return execFileSync(cmd, args, {
    cwd: rootDir,
    env: { ...env, ...extraEnv },
    encoding: 'utf8',
    shell: false,
    stdio: ['ignore', 'pipe', 'inherit'],
  }).trim()
}

try {
  execFileSync('pnpm', ['build'], {
    cwd: rootDir,
    env,
    shell: process.platform === 'win32',
    stdio: 'inherit',
  })

  if (!fs.existsSync(distDir)) {
    throw new Error('Build finished without creating dist/ directory.')
  }

  fs.writeFileSync(path.join(distDir, '.nojekyll'), '')

  const tmpIndex = path.join(os.tmpdir(), `dexs-gh-pages-index-${process.pid}`)
  const gitEnv = { GIT_INDEX_FILE: tmpIndex }

  try {
    run('git', ['--work-tree', distDir, 'add', '-f', '--all'], gitEnv)
    const treeHash = run('git', ['write-tree'], gitEnv)

    let parentArgs = []
    try {
      const parentHash = run('git', ['rev-parse', '--verify', 'refs/heads/gh-pages'])
      if (parentHash) parentArgs = ['-p', parentHash]
    } catch {
      // Initial orphan commit for gh-pages
    }

    const commitHash = run(
      'git',
      ['commit-tree', treeHash, ...parentArgs, '-m', `chore: deploy pages (${new Date().toISOString()})`],
      gitEnv,
    )

    run('git', ['update-ref', 'refs/heads/gh-pages', commitHash])
    console.log(`Updated local branch gh-pages -> ${commitHash.slice(0, 7)}`)

    if (shouldPush) {
      execFileSync('git', ['push', '-f', 'origin', 'gh-pages'], {
        cwd: rootDir,
        stdio: 'inherit',
      })
    }
  } finally {
    if (fs.existsSync(tmpIndex)) fs.rmSync(tmpIndex, { force: true })
  }
} finally {
  if (fs.existsSync(distDir)) {
    fs.rmSync(distDir, { recursive: true, force: true })
  }
}
