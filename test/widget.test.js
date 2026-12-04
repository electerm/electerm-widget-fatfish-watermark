/**
 * Manifest, stylesheet, pixel artwork and the host api calls, checked without
 * an Electron runtime (and without a host). Run: npm test
 */

const test = require('node:test')
const assert = require('node:assert')
const fs = require('node:fs')
const path = require('node:path')

const ROOT = path.join(__dirname, '..')
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'))
const style = fs.readFileSync(path.join(ROOT, 'style.css'), 'utf8')
const {
  pixelate,
  readPng
} = require(path.join(ROOT, 'tools', 'build-watermark'))


test('the id is what the widget folder is called', () => {
  assert.strictEqual(pkg.electerm.id, 'fatfish-watermark')
  assert.strictEqual(pkg.name, pkg.electerm.id)
  assert.match(pkg.electerm.id, /^[a-z0-9-]+$/)
  assert.strictEqual(pkg.main, undefined)
})

test('it is an auto-runnable instance widget with style and two knobs', () => {
  assert.strictEqual(pkg.electerm.type, 'instance')
  assert.strictEqual(pkg.electerm.singleInstance, true)
  assert.strictEqual(pkg.electerm.autoRun, true)
  assert.strictEqual(pkg.electerm.persist, true)
  const configs = pkg.electerm.configs
  assert.deepStrictEqual(configs.map(c => c.name), ['style', 'opacity', 'size', 'autoRun'])
  assert.deepStrictEqual(configs.map(c => c.type), ['select', 'number', 'number', 'boolean'])
  assert.deepStrictEqual(configs[0].choices.map(c => c.value), ['tiger', 'original', 'color'])
  assert.deepStrictEqual(configs[0].choices.map(c => c.label), ['Tiger hat', 'Original PNG', 'Colour pixel art'])
  assert.strictEqual(configs[0].default, 'tiger')
  assert.strictEqual(configs[1].default, 20)
  assert.strictEqual(configs[2].default, 78)
  assert.strictEqual(configs[3].default, true)
})

test('the stylesheet references the declared images and configurable defaults', () => {
  const { assets } = pkg.electerm
  assert.deepStrictEqual(assets.css, ['style.css'])
  assert.deepStrictEqual(assets.settings, ['style', 'opacity', 'size'])
  assert.deepStrictEqual([...style.matchAll(/url\("([^"]+)"\)/g)].map(match => match[1]), assets.images)
  for (const image of assets.images) {
    assert.strictEqual(readPng(path.join(ROOT, image)).w, 200, image)
  }
  assert.match(style, /data-terminal-background="default"/)
  assert.match(style, /data-widget-fatfish-watermark~="style-color"/)
  assert.match(style, /--widget-fatfish-watermark-opacity, 20/)
  assert.match(style, /--widget-fatfish-watermark-size, 78/)
  assert.match(style, /min\(var\(--fatfish-height\), var\(--fatfish-native-height, 200px\)\)/)
})

test('the pixel art is a transparent, eight-colour, solid-square sprite', () => {
  const file = path.join(ROOT, 'assets', 'fatfish-pixel-art.png')
  assert.ok(fs.existsSync(file))
  const { w, h, rgba } = readPng(file)
  assert.strictEqual(w, 200)
  assert.strictEqual(h, 268)
  const colors = new Set()
  let transparent = 0
  for (let i = 0; i < w * h; i++) {
    const d = i * 4
    if (rgba[d + 3] === 0) transparent++
    else colors.add(`${rgba[d]},${rgba[d + 1]},${rgba[d + 2]}`)
  }
  assert.ok(transparent > w * h * 0.2, 'transparent background')
  assert.ok(colors.size >= 5 && colors.size <= 10, 'an 8-ish colour palette')
  assert.ok(fs.statSync(file).size < 20 * 1024, 'small enough to inline as a data URL')

  // every 4x4 cell is one solid square — that is what makes it pixel art
  for (let gy = 0; gy < 67; gy += 7) {
    for (let gx = 0; gx < 50; gx += 9) {
      const first = rgba[((gy * 4) * w + gx * 4) * 4 + 3]
      for (let y = gy * 4; y < (gy + 1) * 4; y += 3) {
        for (let x = gx * 4; x < (gx + 1) * 4; x += 3) {
          assert.strictEqual(rgba[(y * w + x) * 4 + 3], first)
        }
      }
    }
  }
})

test('the pixel grid is deterministic and the source sprite is shipped', () => {
  const src = path.join(ROOT, 'assets', 'source-front.png')
  assert.ok(fs.existsSync(src))
  const image = readPng(src)
  assert.strictEqual(image.w, 200)
  assert.strictEqual(image.h, 266)
  const a = pixelate(image, 50, 67)
  const b = pixelate(image, 50, 67)
  assert.strictEqual(a.cells.length, 50 * 67)
  assert.deepStrictEqual(
    a.cells.map(c => [c.color, Math.round(c.cov * 100)]),
    b.cells.map(c => [c.color, Math.round(c.cov * 100)])
  )
})

test('the removed theme-colour mask is gone from every shipped file', () => {
  const files = ['main.js', 'style.css', 'package.json', 'preview.html',
    'README.md', 'README_CN.md', 'NOTICE.md', 'lib/watermark.js']
  for (const rel of files) {
    const file = path.join(ROOT, rel)
    if (!fs.existsSync(file)) continue
    const text = fs.readFileSync(file, 'utf8')
    assert.doesNotMatch(text, /fatfish-watermark\.png/, `${rel} still references the mask PNG`)
    assert.doesNotMatch(text, /--style=line/, `${rel} still documents the line-art option`)
    assert.doesNotMatch(text, /Theme-colour mask/, `${rel} still offers the mask style`)
  }
  assert.strictEqual(fs.existsSync(path.join(ROOT, 'assets', 'fatfish-watermark.png')), false)
})
