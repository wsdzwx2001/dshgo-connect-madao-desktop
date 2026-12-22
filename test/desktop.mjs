// 桌面端适配回归：原生 Web API（状态 / 操作）与 client.js 插槽注册。
// 不依赖 dsh-go：ctx 里没有 dshGo，验证桌面端走的是 WebServer + 浏览器原生的 slots。
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'
import { startMock } from './mock-gateway.mjs'

const MOCK = 8860
const BRIDGE_PORT = 8861
const AK = 'TESTAKTESTAKTESTAK00'
const SK = 'testSKtestSKtestSKtestSKtestSKtestSK00'
const TOKEN = 'test-security-token'

const HOME = join(tmpdir(), 'madao-desktop-test')
rmSync(HOME, { recursive: true, force: true })
mkdirSync(HOME, { recursive: true })
process.env.HOME = HOME
process.env.USERPROFILE = HOME
delete process.env.MADAO_AK
delete process.env.MADAO_SK
delete process.env.MADAO_SECURITY_TOKEN

const realFetch = globalThis.fetch
let iamCalls = 0
globalThis.fetch = async (input, init) => {
  const url = String(input?.url ?? input)
  if (url.includes('iam.cn-north-4.myhuaweicloud.com')) {
    iamCalls++
    return new Response(
      JSON.stringify({
        credential: { access: AK, secret: SK, securitytoken: TOKEN, expires_at: new Date(Date.now() + 3600e3).toISOString() },
      }),
      { status: 200, headers: { 'content-type': 'application/json' } },
    )
  }
  return realFetch(input, init)
}

const mock = await startMock(MOCK)
const { apply, API_PREFIX } = await import('../lib/index.js')
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
async function until(describe, check, timeoutMs = 20_000) {
  const start = Date.now()
  while (Date.now() - start < timeoutMs) {
    const value = await check()
    if (value) return value
    await wait(50)
  }
  throw new Error(`等待超时：${describe}`)
}

// ── 模拟桌面端 Host 上下文：没有 dshGo，只有 configEditor + webServer ──
const disposers = []
const routes = []
const edits = []
const entry = {
  options: {
    id: 'llm-pi-ai',
    name: '@deepseek-ai/dsh-llm-pi-ai',
    config: { providers: { 'custom-x': { displayName: '自定义', api: 'openai-completions' } } },
  },
}
const editor = {
  entries: () => [entry],
  canWrite: () => true,
  edit: async (target, change) => {
    target.options.config = await change(structuredClone(target.options.config), structuredClone(target.options.config))
    edits.push(structuredClone(target.options.config))
  },
}
const webServer = {
  register(route) {
    routes.push(route)
    return () => {}
  },
}
const ctx = {
  effect: (cb) => disposers.push(cb()),
  get: () => undefined,
  inject: (names, fn) => {
    if (names.includes('configEditor')) return fn({ configEditor: editor })
    if (names.includes('webServer')) return fn({ webServer, effect: (cb) => disposers.push(cb()) })
    // 桌面端没有 dshGo：不调用回调，验证不会等它。
  },
}

const { bridge } = apply(ctx, {
  port: BRIDGE_PORT,
  gateway: `http://127.0.0.1:${MOCK}`,
  refreshMs: 0,
  autoCheckin: false,
})

let api
let base
let server

try {
  await until('Web API 路由注册', () => routes.length === 2)
  const route = routes.find((r) => r.kind === 'prefix')
  const pingRoute = routes.find((r) => r.path === `${API_PREFIX}/ping`)
  assert.equal(route.kind, 'prefix')
  assert.equal(route.path, API_PREFIX)
  assert.equal(route.auth, 'required')
  assert.ok(pingRoute, '应注册匿名 ping 探活路由')
  assert.equal(pingRoute.auth, 'anonymous')
  assert.equal(API_PREFIX, '/dshgo-connect-madao-desktop/api')

  server = createServer((req, res) => {
    const pathname = new URL(req.url, 'http://localhost').pathname
    const selected = pathname === `${API_PREFIX}/ping` ? pingRoute : route
    const peer = req.headers['x-test-guest'] === '1' ? { principal: { kind: 'guest' } } : { principal: { kind: 'owner' } }
    Promise.resolve(selected.handler(req, res, selected === pingRoute ? undefined : peer)).catch((error) => {
      res.statusCode = 500
      res.end(String(error))
    })
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  base = `http://127.0.0.1:${server.address().port}${API_PREFIX}`

  api = async (method, path, body, options = {}) => {
    const headers = { accept: 'application/json', ...(options.headers ?? {}) }
    if (options.guest) headers['x-test-guest'] = '1'
    const init = { method, headers }
    if (body !== undefined) {
      if (!('content-type' in headers)) headers['content-type'] = 'application/json'
      init.body = typeof body === 'string' ? body : JSON.stringify(body)
    }
    const response = await realFetch(`${base}${path}`, init)
    let json = null
    try {
      json = await response.json()
    } catch {}
    return { status: response.status, json, headers: response.headers }
  }
  const act = async (action, payload = {}) => {
    const response = await api('POST', '/action', { ...payload, action })
    assert.equal(response.status, 200, `${action} 应返回 200: ${JSON.stringify(response.json)}`)
    return response.json
  }
  const getStatus = async () => {
    const response = await api('GET', '/status')
    assert.equal(response.status, 200)
    return response.json
  }

  // ── 1. 初始状态：未配置，不依赖旧界面就注册上了 API ──────────
  const ping = await api('GET', '/ping')
  assert.equal(ping.status, 200)
  assert.equal(ping.json.ok, true)
  assert.equal(ping.json.service, 'dshgo-connect-madao-desktop')
  assert.equal(ping.json.api, API_PREFIX)
  assert.equal(ping.json.ownerRequired, true)
  assert.equal(typeof ping.json.statusPolls, 'number')
  assert.equal((await api('POST', '/ping', {})).status, 405)
  const initial = await getStatus()
  assert.equal(initial.ok, false)
  assert.equal(initial.configured, false)
  assert.equal(initial.stage, 'credentials')
  assert.deepEqual(initial.modelList, [])
  assert.equal(initial.port, BRIDGE_PORT)
  assert.equal(edits.length, 0, '未配置凭证时不应写 provider')

  // 旧界面（dshGo）在桌面端不出现；原生 API 仍可用。
  // ── 2. API 的鉴权 / 请求格式边界 ────────────────────────────
  assert.equal((await api('GET', '/status', undefined, { guest: true })).status, 403)
  assert.equal((await api('POST', '/action', { action: 'sync' }, { guest: true })).status, 403)
  assert.equal((await api('GET', '/action')).status, 405)
  assert.equal((await api('POST', '/action', '{}', { headers: { 'content-type': 'text/plain' } })).status, 415)
  assert.equal((await api('POST', '/action', '{not json')).status, 400)
  assert.equal((await api('GET', '/nope')).status, 404)
  assert.deepEqual((await act('unknownAction')).error, 'unknown_action')
  console.log('· 桌面 Web API：注册 / owner-only / 405 / 415 / 400 / 404')

  // ── 3. 凭证：先校验，再保存；保存后自动握手、同步模型、自检 ─────
  assert.equal((await act('saveCredentials', { ak: '', sk: '' })).error, 'missing_credentials')
  assert.equal((await act('saveCredentials', { ak: 'short', sk: 'short' })).error, 'invalid_credentials')
  assert.equal((await act('saveCredentials', { ak: AK, sk: AK })).error, 'invalid_credentials')
  const saved = await act('saveCredentials', { ak: AK, sk: SK })
  assert.equal(saved.ok, true)
  assert.equal(saved.verified, true, '保存并验证应在请求结束前完成')

  const connected = await until('保存凭证后连接就绪并同步模型', async () => {
    const status = await getStatus()
    return status.ok && status.modelList.length === 2 ? status : null
  })
  assert.equal(connected.configured, true)
  assert.equal(connected.ak, 'TEST…AK00')
  assert.equal(connected.modelsSource, 'gateway')
  assert.ok(connected.credit && connected.credit.remain === 380, '自检后额度应已拉到')
  assert.deepEqual(connected.modelList.map((m) => m.id).sort(), ['mock-fast', 'mock-pro'])
  assert.ok(connected.modelList.every((m) => m.enabled === false), '新拉到的模型默认全部关闭')
  assert.ok(iamCalls >= 1, '保存凭证后应通过 IAM 换取临时凭证')
  await wait(600)
  assert.equal(edits.length, 0, '全部模型关闭时不应写 provider')
  console.log('· 桌面 Web API：保存凭证 → 自动握手 / 同步 / 自检，模型默认关闭')

  // ── 4. 模型开关：写 enabled 白名单 / 写 provider / 全关移除 ────
  let toggled = await act('toggleModel', { id: 'mock-fast' })
  assert.equal(toggled.ok, true)
  assert.equal(toggled.enabled, true)
  await until('启用 mock-fast 后 provider 写入', () => edits.length > 0)
  let profile = edits.at(-1).providers['madao-go']
  assert.equal(profile.models.length, 1)
  assert.equal(profile.models[0].id, 'mock-fast')
  assert.deepEqual(profile.models[0].reasoningEfforts, { low: 'low', high: 'high', max: 'max' })
  assert.equal(profile.baseURL, `http://127.0.0.1:${BRIDGE_PORT}/v1`)
  assert.equal(edits.at(-1).providers['custom-x'].displayName, '自定义', '应保留其他 provider')
  const prefsFile = join(HOME, '.config', 'dshgo-connect-madao', 'models.json')
  assert.deepEqual(JSON.parse(readFileSync(prefsFile, 'utf8')), { enabled: ['mock-fast'] })
  assert.equal((await getStatus()).modelList.find((m) => m.id === 'mock-fast').enabled, true)

  toggled = await act('toggleModel', { id: 'mock-pro' })
  assert.equal(toggled.ok, true)
  await until('启用 mock-pro 后 provider 更新', () => edits.length > 1 && edits.at(-1).providers['madao-go'].models.length === 2)
  assert.deepEqual(JSON.parse(readFileSync(prefsFile, 'utf8')), { enabled: ['mock-fast', 'mock-pro'] })

  await act('toggleModel', { id: 'mock-fast' })
  await act('toggleModel', { id: 'mock-pro' })
  await until('全部停用后 provider 移除', () => edits.length > 2 && edits.at(-1).providers['madao-go'] === undefined)
  assert.deepEqual(JSON.parse(readFileSync(prefsFile, 'utf8')), { enabled: [] })
  assert.equal((await act('toggleModel', { id: 'not-there' })).error, 'model_gone')
  console.log('· 桌面 Web API：模型白名单 / provider 写入与移除 / 保留其他 provider')

  // 恢复启用状态，供后续测试使用
  await act('toggleModel', { id: 'mock-fast' })
  await act('toggleModel', { id: 'mock-pro' })
  await until('恢复启用后 provider 写入', () => edits.at(-1).providers['madao-go']?.models.length === 2)

  // ── 5. 测试连接 / 同步模型 / 签到 / 自动签到 ─────────────────
  const tested = await act('test')
  assert.equal(tested.ok, true)
  assert.equal(tested.result.ok, true, JSON.stringify(tested.result))
  assert.ok(tested.result.steps.length >= 5)

  const synced = await act('sync')
  assert.equal(synced.ok, true)
  assert.equal(synced.result.ok, true)
  assert.equal(synced.result.models, 2)

  const claim = await act('checkin')
  assert.equal(claim.ok, true)
  assert.equal(claim.result.claimed, true)
  assert.equal(claim.result.amount, 10)
  await until('签到后额度刷新', () => bridge.status().credit?.remain === 380)
  let after = await getStatus()
  assert.equal(after.checkin.claimable, false)
  assert.equal(after.checkin.status, 'CONFIRMED')

  const off = await act('autoCheckin', { enabled: false })
  assert.equal(off.enabled, false)
  assert.equal(bridge.state.autoCheckin, false)
  const settingsFile = join(HOME, '.config', 'dshgo-connect-madao', 'settings.json')
  assert.equal(JSON.parse(readFileSync(settingsFile, 'utf8')).autoCheckin, false)
  const on = await act('autoCheckin', { enabled: true })
  assert.equal(on.enabled, true)
  assert.equal(JSON.parse(readFileSync(settingsFile, 'utf8')).autoCheckin, true)
  await wait(50)
  assert.equal((await getStatus()).autoCheckin, true)
  console.log('· 桌面 Web API：测试连接 / 同步 / 签到 / 自动签到开关落盘')

  // ── 6. 状态快照包含 Client 需要的派生字段 ────────────────────
  const final = await getStatus()
  for (const key of ['ok', 'stage', 'configured', 'ak', 'models', 'modelsSource', 'modelList', 'credit', 'checkin', 'autoCheckin', 'test', 'testing', 'port']) {
    assert.ok(key in final, `status 缺少 ${key}`)
  }
  assert.ok(final.modelList.every((m) => typeof m.enabled === 'boolean' && m.name && m.id && m.context > 0 && m.maxOutput > 0))
  console.log('· 桌面 Web API：状态快照字段齐全')

  // ── 7. client.js：手写模块能被 factory 加载并向正确的插槽注册 ──
  const file = fileURLToPath(new URL('../client.js', import.meta.url))
  const source = readFileSync(file, 'utf8')
  let loaded
  const reactStub = {
    createElement: () => null,
    useCallback: (fn) => fn,
    useEffect: () => {},
    useRef: (value) => ({ current: value }),
    useState: (value) => [value, () => {}],
    useSyncExternalStore: (subscribe, getSnapshot) => getSnapshot(),
  }
  vm.runInNewContext(source, {
    window: { __ModuleLoader__: { load: (definition) => (loaded = definition) } },
    console,
  })
  assert.ok(loaded, 'client.js 应调用 window.__ModuleLoader__.load')
  assert.equal(loaded.id, 'dshgo-connect-madao-desktop')
  const clientPlugin = loaded.factory((name) => {
    assert.equal(name, 'react')
    return reactStub
  })
  assert.ok(clientPlugin && typeof clientPlugin.apply === 'function')
  assert.deepEqual(Array.from(clientPlugin.inject), ['slots', 'locale', 'layout'])

  const registrations = []
  const t = (key) => key
  const fakeClientCtx = {
    effect: () => {},
    locale: {
      register: (ns) => {
        assert.equal(ns, 'dshgo-connect-madao-desktop')
        return () => {}
      },
      bind: () => t,
    },
    layout: { selectPanel: () => {} },
    slots: {
      inject: (name, callback) => callback(),
      register: (options, component) => {
        registrations.push({ options, component })
        return () => {}
      },
    },
  }
  clientPlugin.apply(fakeClientCtx)
  const bySlot = (name) => registrations.filter((r) => r.options.name === name)
  assert.equal(bySlot('sidebar.panellist').length, 1)
  assert.equal(bySlot('sidebar.panellist')[0].options.id, 'madao')
  assert.equal(bySlot('sidebar.panellist')[0].options.locale, 'dshgo-connect-madao-desktop')
  assert.equal(bySlot('sidebar.panellist')[0].options.label(), 'panelTitle')
  assert.equal(typeof bySlot('sidebar.panellist')[0].component, 'function')
  assert.equal(bySlot('main').length, 1)
  assert.equal(bySlot('main')[0].options.key, 'madao')
  assert.equal(bySlot('main')[0].options.locale, 'dshgo-connect-madao-desktop')
  assert.equal(bySlot('conversation.composer.dock').length, 1)
  assert.equal(bySlot('conversation.composer.dock')[0].options.id, 'dshgo-connect-madao-status')
  assert.equal(bySlot('conversation.composer.dock')[0].options.locale, 'dshgo-connect-madao-desktop')
  assert.equal(typeof bySlot('conversation.composer.dock')[0].options.inject().openPanel, 'function')

  // 字典完整性：所有 t('key') 在 zh / en 里都存在，且插值占位符一致。
  const extract = (name) => {
    const block = source.match(new RegExp(`const ${name} = \\{([\\s\\S]*?)\\n    \\}`))
    assert.ok(block, `找不到 ${name} 字典`)
    try {
      return new Function(`return ({${block[1]}})` )()
    } catch (error) {
      throw new Error(`${name} 字典语法错误：${error.message}`)
    }
  }
  const zh = await extract('ZH')
  const en = await extract('EN')
  const used = new Set([...source.matchAll(/\bt\('([A-Za-z0-9_]+)'/g)].map((m) => m[1]))
  assert.ok(used.size > 50)
  for (const key of used) {
    assert.ok(key in zh, `zh 缺少 ${key}`)
    assert.ok(key in en, `en 缺少 ${key}`)
  }
  for (const key of Object.keys(zh)) {
    const a = (zh[key].match(/\{\w+\}/g) ?? []).sort().join(',')
    const b = (en[key]?.match(/\{\w+\}/g) ?? []).sort().join(',')
    assert.equal(a, b, `${key} 的占位符不一致`)
  }
  console.log('· client.js：模块卸载 / 三个原生插槽注册 / 中英文字典完整')

  console.log('\n✅ 桌面端适配通过：无 dshGo 的 Host API + 原生侧栏面板 / 输入框状态条注册')
} finally {
  try {
    if (server) await new Promise((resolve) => server.close(resolve))
  } catch {}
  for (const dispose of [...disposers].reverse()) {
    try {
      dispose()
    } catch {}
  }
  try {
    await bridge.close()
  } catch {}
  try {
    await mock.close()
  } catch {}
  await wait(100)
  globalThis.fetch = realFetch
  rmSync(HOME, { recursive: true, force: true })
}
process.exit(0)
