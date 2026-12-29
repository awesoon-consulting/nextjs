import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { TEAM_HOSTS, teamCsp, teamRoute } from '../../../src/lib/team/headers'

const base = { enabled: true, inPlace: false, teamHost: 'awesoon-team.vercel.app' }
const route = (host: string, pathname: string, over = {}) => teamRoute({ ...base, host, pathname, ...over })

test('the public site keeps its own paths, including ones that start with the same letters', () => {
  for (const path of ['/', '/en', '/en/team', '/teams', '/games/privacy']) assert.equal(route('awesoontechnologies.com', path).kind, 'site')
})

test('the public site sends /team to the team host', () => {
  assert.deepEqual(route('awesoontechnologies.com', '/team/inbox'), { kind: 'redirect', host: 'awesoon-team.vercel.app', pathname: '/team/inbox' })
})

test('the team host serves only the team area', () => {
  for (const host of TEAM_HOSTS) {
    assert.equal(route(host, '/team/inbox').kind, 'serve')
    assert.equal(route(`${host}:3000`, '/').kind, 'redirect')
    for (const path of ['/en', '/play/tower-draft', '/games/privacy', '/api/submit-lead', '/images/tapbody/demo/index.html', '/teams'])
      assert.equal(route(host, path).kind, 'missing')
  }
})

test('switched off, the team area does not exist anywhere', () => {
  for (const host of ['awesoontechnologies.com', TEAM_HOSTS[0]]) assert.equal(route(host, '/team', { enabled: false }).kind, 'missing')
})

test('the proxy matcher names every team host', () => {
  const source = readFileSync('proxy.ts', 'utf8')
  for (const host of TEAM_HOSTS) assert.ok(source.includes(host.replaceAll('.', '\\\\.')), host)
})

test('the team policy allows no outside scripts', () => {
  const policy = teamCsp('abc', 'https://x.supabase.co')
  assert.ok(!/google|jsdelivr/.test(policy))
  assert.ok(!policy.split('; ').find((d) => d.startsWith('script-src'))!.includes('unsafe'))
})
