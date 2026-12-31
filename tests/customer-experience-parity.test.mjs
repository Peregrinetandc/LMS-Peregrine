import assert from 'node:assert/strict'
import fs from 'node:fs'
import test from 'node:test'

const read = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8')

test('PWA manifest launches directly into /dashboard', () => {
  const manifest = read('src/app/manifest.ts')
  assert.match(manifest, /start_url:\s*["']\/dashboard["']/)
})

test('signed-in visitors on / redirect straight to /dashboard', () => {
  const home = read('src/app/page.tsx')
  assert.match(home, /if\s*\(\s*user\s*\)\s*\{\s*redirect\(['"]\/dashboard['"]\)/)
})

test('iPhone PWA metadata uses emerald brand, safe-area viewport, and standalone detection', () => {
  const layout = read('src/app/layout.tsx')
  const manifest = read('src/app/manifest.ts')
  const install = read('src/app/(dashboard)/dashboard/settings/_components/InstallAppCard.tsx')
  const drawer = read('src/components/DashboardNavDrawer.tsx')
  assert.match(layout, /themeColor:\s*["']#064E3B["']/)
  assert.match(layout, /viewportFit:\s*["']cover["']/)
  assert.match(layout, /apple-touch-icon\.png/)
  assert.match(layout, /title:\s*["']Peregrine Academy["']/)
  assert.match(manifest, /theme_color:\s*["']#064E3B["']/)
  assert.match(manifest, /purpose:\s*["']maskable["']/)
  assert.match(manifest, /purpose:\s*["']any["']/)
  assert.match(install, /standalone/)
  assert.match(drawer, /safe-area-inset-top/)
  assert.match(drawer, /safe-area-inset-bottom/)
})

test('learner dashboard shows progress and continue learning with no sales banners or prices', () => {
  const dash = read('src/app/(dashboard)/dashboard/_components/LearnerDashboard.tsx')
  const cont = read('src/app/(dashboard)/dashboard/_components/ContinueLearning.tsx')
  const pkg = read('src/app/(dashboard)/dashboard/_components/LearningPackageCard.tsx')
  assert.match(cont, /Continue Learning/)
  assert.match(pkg, /Your course access runs until/)
  for (const src of [dash, cont, pkg]) {
    assert.doesNotMatch(src, /₹|Buy Now|Enroll Now|YEAR-END SALE|Discount|Offer/i)
  }
})
