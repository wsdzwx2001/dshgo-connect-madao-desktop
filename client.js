// dshgo-connect-madao-desktop：桌面端 DSH 的浏览器半部。
// 通过同源 Web API 读取 Host 的桥接状态，并把面板 / 状态条渲染进 DSH 的原生插槽。
window.__ModuleLoader__.load({
  id: 'dshgo-connect-madao-desktop',
  factory(require) {
    const React = require('react')
    const e = React.createElement
    const { useCallback, useEffect, useRef, useState, useSyncExternalStore } = React

    const NS = 'dshgo-connect-madao-desktop'
    const PANEL_ID = 'madao'
    const API = '/dshgo-connect-madao-desktop/api'

    // ── 文案 ──────────────────────────────────────────────────
    const ZH = {
      panelTitle: '码道 CodeArts',
      panelSubtitle: '通过本机桥接华为云码道（CodeArts Agent）。凭证仅保存在本机。',
      refresh: '刷新',
      tabOverview: '连接与模型',
      tabCredentials: '凭证设置',
      connectionTitle: '连接状态',
      loading: '正在读取码道状态…',
      loadError: '无法读取码道状态：{message}',
      status: '状态',
      credentialsField: '凭证',
      ak: 'AK',
      sts: 'STS',
      bridgeLabel: '桥接',
      modelsField: '模型',
      quota: '剩余额度',
      creditCaption: '共 {total} · 已用 {used}',
      creditExpiring: ' · 即将过期 {expiring}',
      creditQueryFailed: '查询失败：{error}',
      creditRefreshing: '自动刷新中…',
      creditUnit: '积分',
      fillCredentials: '填写凭证',
      testConnection: '测试连接',
      syncModels: '同步模型',
      testing: '正在自检…',
      syncing: '正在同步模型…',
      checkinDaily: '每日签到',
      todayCheckin: '今日签到',
      checkinReward: '签到奖励',
      autoCheckinLabel: '自动签到',
      autoCheckinOn: '已开启',
      autoCheckinOff: '已关闭',
      checkinNow: '立即签到',
      checkingIn: '正在签到…',
      testResult: '自检结果',
      modelsTitle: '模型',
      modelsHint: '新拉到的模型默认关闭。启用后才会出现在模型选择器里；全部停用会移除码道 provider。',
      modelsEmpty: '还没有拉取到模型。填写凭证并同步后，这里会列出网关返回的模型。',
      modelsGateway: '网关',
      modelsCached: '上次同步',
      modelsNotFetched: '未拉取',
      enableModel: '启用',
      disableModel: '停用',
      enabledLabel: '已启用',
      disabledLabel: '已停用',
      modelMeta: '{id} · {context} 上下文{images}',
      modelImages: ' · 图片',
      modelMaxOut: '输出上限 {value}',
      statusTesting: '检测中…',
      statusTestFailed: '自检失败',
      statusPortBusy: '桥接端口被占用',
      statusReady: '就绪',
      statusReconnecting: '握手失败（自动重连中）',
      statusHandshakeFailed: '握手失败',
      statusCredentialError: '凭证错误',
      statusNoCredentials: '未配置凭证',
      credConfigured: '已配置',
      credNotConfigured: '未配置',
      stsNotNeeded: '免 STS',
      checkinAvailable: '可领取',
      checkinPending: '待确认',
      checkinConfirmed: '已到账',
      checkinConsumed: '已用完',
      checkinUnavailable: '无签到活动',
      checkinQueryFailed: '查询失败',
      checkinNotFetched: '未查询',
      checkinPendingClaim: '待领取',
      checkinClaimed: '已领取',
      checkinTodayClaimable: '今日可领',
      errorCreditPrefix: '额度：',
      errorCheckinPrefix: '签到：',
      errorHeartbeatPrefix: '心跳：',
      stepCredentials: '凭证',
      stepHandshake: '密钥协商',
      stepModels: '模型清单',
      stepCredit: '额度',
      stepCheckin: '签到',
      separator: '：',
      toastTestPassed: '五项全绿',
      toastTestFailed: '失败：{name}',
      toastTestWarn: '{name}异常，其余正常',
      toastSaved: '已保存，正在验证…',
      toastSavedVerified: '已保存并验证通过',
      toastSavedTestFailed: '已保存，但自检未通过',
      toastSyncOk: '已拉到 {count} 个模型',
      toastSyncFailed: '同步失败：{message}',
      toastCheckinSuccess: '签到成功 +{amount}',
      toastAutoOn: '自动签到已开启',
      toastAutoOff: '自动签到已关闭',
      toastModelOn: '已启用 {name}',
      toastModelOff: '已停用 {name}',
      toastMissingCredentials: '没读到 AK/SK，两个输入框都填一下',
      toastInvalidCredentials: 'AK 或 SK 格式不对，请检查后重试',
      toastModelGone: '模型已不在清单里',
      toastNoModels: '先填凭证，再调整模型',
      toastSaveFailed: '保存失败：{message}',
      toastRequestFailed: '操作失败：{message}',
      stripReady: '码道 就绪',
      stripRemaining: '码道 剩 {remain}',
      stripRemainTail: ' · 剩 {remain}',
      stripCheckinTail: '码道 可签到{tail}',
      stripQuotaError: '码道 就绪 · 额度异常',
      stripTesting: '码道 检测中…',
      stripTestFailed: '码道 自检失败',
      stripPortBusy: '码道 端口被占用',
      stripOff: '码道 未就绪',
      stripLoading: '码道 加载中…',
      stripLoadFailed: '码道 状态读取失败',
      stripCredentialError: '码道 凭证错误',
      stripHandshakeFailed: '码道 握手失败',
      stripReconnecting: '码道 重连中…',
      credsTitle: '凭证设置',
      credsHint: '填写华为云 IAM 的 AK/SK，保存后会自动验证。',
      akLabel: 'Access Key ID',
      skLabel: 'Secret Access Key',
      akPlaceholder: '华为云 AK',
      skPlaceholder: '华为云 SK',
      saveAndVerify: '保存并验证',
      saving: '正在保存并验证…',
      currentAk: '当前 AK',
      recentError: '最近错误',
      configLocation: '凭据文件：~/.config/dshgo-connect-madao/credentials.json；也可使用环境变量 MADAO_AK / MADAO_SK。',
    }

    const EN = {
      panelTitle: 'Madao CodeArts',
      panelSubtitle: 'Connect Huawei Cloud CodeArts Agent through a local bridge. Credentials stay on this machine.',
      refresh: 'Refresh',
      tabOverview: 'Connection & models',
      tabCredentials: 'Credentials',
      connectionTitle: 'Connection',
      loading: 'Loading Madao status…',
      loadError: 'Cannot read Madao status: {message}',
      status: 'Status',
      credentialsField: 'Credentials',
      ak: 'AK',
      sts: 'STS',
      bridgeLabel: 'Bridge',
      modelsField: 'Models',
      quota: 'Remaining quota',
      creditCaption: 'total {total} · used {used}',
      creditExpiring: ' · expiring {expiring}',
      creditQueryFailed: 'query failed: {error}',
      creditRefreshing: 'auto-refreshing',
      creditUnit: 'credits',
      fillCredentials: 'Enter credentials',
      testConnection: 'Test connection',
      syncModels: 'Sync models',
      testing: 'Testing…',
      syncing: 'Syncing models…',
      checkinDaily: 'Daily check-in',
      todayCheckin: 'Today',
      checkinReward: 'Reward',
      autoCheckinLabel: 'Auto check-in',
      autoCheckinOn: 'On',
      autoCheckinOff: 'Off',
      checkinNow: 'Check in now',
      checkingIn: 'Checking in…',
      testResult: 'Connection check',
      modelsTitle: 'Models',
      modelsHint: 'New models are disabled by default. Enable one to make it available in the model selector; disabling every model removes the Madao provider.',
      modelsEmpty: 'No models yet. Enter credentials and sync to list the models advertised by the gateway.',
      modelsGateway: 'Gateway',
      modelsCached: 'Cached',
      modelsNotFetched: 'Not fetched',
      enableModel: 'Enable',
      disableModel: 'Disable',
      enabledLabel: 'Enabled',
      disabledLabel: 'Disabled',
      modelMeta: '{id} · {context} context{images}',
      modelImages: ' · images',
      modelMaxOut: 'max output {value}',
      statusTesting: 'Testing…',
      statusTestFailed: 'Check failed',
      statusPortBusy: 'Bridge port busy',
      statusReady: 'Ready',
      statusReconnecting: 'Reconnecting…',
      statusHandshakeFailed: 'Handshake failed',
      statusCredentialError: 'Credential error',
      statusNoCredentials: 'No credentials',
      credConfigured: 'Configured',
      credNotConfigured: 'Not set',
      stsNotNeeded: 'not needed',
      checkinAvailable: 'claimable',
      checkinPending: 'pending',
      checkinConfirmed: 'received',
      checkinConsumed: 'used',
      checkinUnavailable: 'unavailable',
      checkinQueryFailed: 'query failed',
      checkinNotFetched: 'not fetched',
      checkinPendingClaim: 'pending claim',
      checkinClaimed: 'claimed',
      checkinTodayClaimable: 'claimable',
      errorCreditPrefix: 'Quota: ',
      errorCheckinPrefix: 'Check-in: ',
      errorHeartbeatPrefix: 'Heartbeat: ',
      stepCredentials: 'Credentials',
      stepHandshake: 'Key exchange',
      stepModels: 'Models',
      stepCredit: 'Quota',
      stepCheckin: 'Check-in',
      separator: ': ',
      toastTestPassed: 'All checks passed',
      toastTestFailed: 'Failed: {name}',
      toastTestWarn: '{name} is abnormal; the rest passed',
      toastSaved: 'Saved. Verifying…',
      toastSavedVerified: 'Saved and verified',
      toastSavedTestFailed: 'Saved, but the connection check failed',
      toastSyncOk: 'Fetched {count} models',
      toastSyncFailed: 'Sync failed: {message}',
      toastCheckinSuccess: 'Checked in +{amount}',
      toastAutoOn: 'Auto check-in on',
      toastAutoOff: 'Auto check-in off',
      toastModelOn: 'Enabled {name}',
      toastModelOff: 'Disabled {name}',
      toastMissingCredentials: 'Enter both an Access Key ID and a Secret Access Key.',
      toastInvalidCredentials: 'The AK or SK looks invalid. Check both and try again.',
      toastModelGone: 'That model is no longer in the list.',
      toastNoModels: 'Enter credentials before choosing models.',
      toastSaveFailed: 'Save failed: {message}',
      toastRequestFailed: 'Action failed: {message}',
      stripReady: 'Madao ready',
      stripRemaining: 'Madao {remain}',
      stripRemainTail: ' · {remain}',
      stripCheckinTail: 'Madao sign-in{tail}',
      stripQuotaError: 'Madao ready · quota error',
      stripTesting: 'Madao testing…',
      stripTestFailed: 'Madao check failed',
      stripPortBusy: 'Madao port busy',
      stripOff: 'Madao off',
      stripLoading: 'Madao loading…',
      stripLoadFailed: 'Madao status unavailable',
      stripCredentialError: 'Madao credential error',
      stripHandshakeFailed: 'Madao handshake failed',
      stripReconnecting: 'Madao reconnecting…',
      credsTitle: 'Credentials',
      credsHint: 'Enter the Huawei Cloud IAM AK/SK. Saving verifies the connection automatically.',
      akLabel: 'Access Key ID',
      skLabel: 'Secret Access Key',
      akPlaceholder: 'Huawei Cloud AK',
      skPlaceholder: 'Huawei Cloud SK',
      saveAndVerify: 'Save and verify',
      saving: 'Saving and verifying…',
      currentAk: 'Current AK',
      recentError: 'Latest error',
      configLocation: 'Credential file: ~/.config/dshgo-connect-madao/credentials.json; alternatively use MADAO_AK / MADAO_SK.',
    }

    // ── 样式（只用主题 token，透明/派生值也来自 token）───────────
    const CSS = [
      '.mdc-root{flex:1 1 auto;min-height:0;overflow:auto;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-size:13px;line-height:1.5}',
      '.mdc-page{box-sizing:border-box;width:100%;max-width:900px;margin:0 auto;padding:28px 32px 56px;display:flex;flex-direction:column;gap:14px}',
      '.mdc-header{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap}',
      '.mdc-title{margin:0;font-size:22px;line-height:1.3;font-weight:650;letter-spacing:-.01em}',
      '.mdc-sub{margin:6px 0 0;color:var(--dsw-alias-label-secondary);font-size:13px}',
      '.mdc-tabs{display:flex;gap:2px;border-bottom:1px solid var(--dsw-alias-border-l1);margin-top:2px}',
      '.mdc-tab{appearance:none;border:0;background:transparent;color:var(--dsw-alias-label-secondary);padding:8px 12px 9px;font:inherit;font-size:13px;cursor:pointer;border-bottom:2px solid transparent;margin-bottom:-1px;border-radius:6px 6px 0 0}',
      '.mdc-tab:hover{color:var(--dsw-alias-label-primary)}',
      '.mdc-tab[aria-selected="true"]{color:var(--dsw-alias-label-primary);border-bottom-color:var(--dsw-alias-brand-primary);font-weight:600}',
      '.mdc-tab:focus-visible,.mdc-button:focus-visible,.mdc-input:focus-visible,.mdc-chip:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}',
      '.mdc-card{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:12px;padding:16px 18px;display:flex;flex-direction:column;gap:12px}',
      '.mdc-card-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}',
      '.mdc-card-title{margin:0;font-size:13px;font-weight:600;color:var(--dsw-alias-label-primary)}',
      '.mdc-card-note{margin:0;font-size:12.5px;color:var(--dsw-alias-label-secondary)}',
      '.mdc-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px 24px}',
      '.mdc-field{min-width:0;display:flex;flex-direction:column;gap:2px}',
      '.mdc-field-label{font-size:12px;color:var(--dsw-alias-label-secondary)}',
      '.mdc-field-value{font-size:13px;overflow-wrap:anywhere}',
      '.mdc-badge{display:inline-flex;align-items:center;gap:6px;padding:1px 8px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);font-size:12px;white-space:nowrap}',
      '.mdc-dot{width:6px;height:6px;border-radius:50%;background:var(--dsw-alias-state-idle-primary);flex:none}',
      '.mdc-tone--good .mdc-dot,.mdc-dot--good{background:var(--dsw-alias-state-success-primary)}',
      '.mdc-tone--warn .mdc-dot,.mdc-dot--warn{background:var(--dsw-alias-state-warn-primary)}',
      '.mdc-tone--info .mdc-dot,.mdc-dot--info{background:var(--dsw-alias-brand-primary)}',
      '.mdc-tone--error .mdc-dot,.mdc-dot--error{background:var(--dsw-alias-state-error-primary)}',
      '.mdc-metric{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}',
      '.mdc-metric-value{font-size:30px;font-weight:650;line-height:1.1;letter-spacing:-.02em}',
      '.mdc-metric-caption{color:var(--dsw-alias-label-secondary);font-size:12.5px}',
      '.mdc-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
      '.mdc-button{font:inherit;font-size:13px;line-height:20px;padding:5px 12px;border-radius:8px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap}',
      '.mdc-button:hover:not(:disabled){border-color:var(--dsw-alias-label-secondary)}',
      '.mdc-button:disabled{opacity:.55;cursor:default}',
      '.mdc-button--primary{background:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-bg-base);font-weight:600}',
      '.mdc-button--primary:hover:not(:disabled){opacity:.88}',
      '.mdc-steps{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:7px}',
      '.mdc-step{display:flex;gap:8px;align-items:flex-start;font-size:12.5px}',
      '.mdc-step-icon{flex:none;width:16px;text-align:center;font-weight:700}',
      '.mdc-step--ok .mdc-step-icon{color:var(--dsw-alias-state-success-primary)}',
      '.mdc-step--bad .mdc-step-icon{color:var(--dsw-alias-state-error-primary)}',
      '.mdc-step-label{font-weight:600}',
      '.mdc-step-detail{color:var(--dsw-alias-label-secondary);margin-left:6px}',
      '.mdc-models{display:flex;flex-direction:column}',
      '.mdc-model{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:10px 0;border-top:1px solid var(--dsw-alias-border-l1)}',
      '.mdc-model:first-child{border-top:none;padding-top:2px}',
      '.mdc-model-main{min-width:0;display:flex;flex-direction:column;gap:2px}',
      '.mdc-model-name{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-weight:600}',
      '.mdc-model-meta{font-size:12px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere}',
      '.mdc-model-state{font-size:12px;color:var(--dsw-alias-label-secondary);white-space:nowrap}',
      '.mdc-model-state--on{color:var(--dsw-alias-state-success-primary)}',
      '.mdc-model-actions{flex:none;display:flex;align-items:center;gap:8px}',
      '.mdc-tag{font-size:11px;color:var(--dsw-alias-label-secondary);border:1px solid var(--dsw-alias-border-l1);border-radius:5px;padding:0 5px;line-height:1.6;font-weight:400;white-space:nowrap}',
      '.mdc-empty{padding:22px 12px;text-align:center;color:var(--dsw-alias-label-secondary);font-size:13px}',
      '.mdc-banner{border-radius:8px;padding:8px 12px;font-size:12.5px;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-primary);overflow-wrap:anywhere}',
      '.mdc-banner--good{border-color:var(--dsw-alias-state-success-primary)}',
      '.mdc-banner--info{border-color:var(--dsw-alias-brand-primary)}',
      '.mdc-banner--warn{border-color:var(--dsw-alias-state-warn-primary)}',
      '.mdc-banner--error{border-color:var(--dsw-alias-state-error-primary)}',
      '.mdc-toast-slot:empty{display:none}',
      '.mdc-error{color:var(--dsw-alias-state-error-primary);font-size:12.5px;overflow-wrap:anywhere}',
      '.mdc-form{display:flex;flex-direction:column;gap:12px}',
      '.mdc-form-row{display:flex;flex-direction:column;gap:5px}',
      '.mdc-label{font-size:12.5px;font-weight:600}',
      '.mdc-input{box-sizing:border-box;width:100%;font:inherit;font-size:13px;line-height:20px;padding:7px 10px;border-radius:8px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary)}',
      '.mdc-input::placeholder{color:var(--dsw-alias-label-secondary)}',
      '.mdc-form-foot{display:flex;align-items:center;gap:12px;flex-wrap:wrap}',
      '.mdc-code{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:12px;overflow-wrap:anywhere}',
      '.mdc-switch-track{width:26px;height:16px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l2);position:relative;flex:none}',
      '.mdc-switch-thumb{position:absolute;top:1px;left:1px;width:12px;height:12px;border-radius:50%;background:var(--dsw-alias-label-secondary);transition:transform .15s ease}',
      '.mdc-switch[aria-checked="true"] .mdc-switch-track{background:var(--dsw-alias-state-success-primary);border-color:var(--dsw-alias-state-success-primary)}',
      '.mdc-switch[aria-checked="true"] .mdc-switch-thumb{transform:translateX(10px);background:var(--dsw-alias-bg-base)}',
      '.mdc-chip{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);border-radius:999px;padding:2px 10px 2px 8px;font:inherit;font-size:12px;line-height:20px;cursor:pointer;max-width:min(100%,360px)}',
      '.mdc-chip:hover{border-color:var(--dsw-alias-border-l2);color:var(--dsw-alias-label-primary)}',
      '.mdc-chip-text{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.mdc-strip-wrap{display:flex;justify-content:center;padding:4px 12px 8px}',
      '@media (max-width:720px){.mdc-page{padding:20px 16px 40px}.mdc-strip-wrap{padding:4px 8px 8px}}',
    ].join('\n')

    function Styles() {
      return e('style', null, CSS)
    }

    // ── 状态计算 ──────────────────────────────────────────────
    function isTestFailed(s) {
      return Boolean(s.test && s.test.ok === false && !s.test.stale && !s.testing)
    }

    function credentialErrorOf(s) {
      return Boolean(s.error && !/还没有码道凭证/.test(String(s.error)))
    }

    function statusInfo(s, t) {
      if (s.testing) return { text: t('statusTesting'), tone: 'info' }
      if (isTestFailed(s)) return { text: t('statusTestFailed'), tone: 'warn' }
      if (s.stage === 'bridge') return { text: t('statusPortBusy'), tone: 'warn' }
      if (s.ok) return { text: t('statusReady'), tone: 'good' }
      if ((s.reconnectFailures ?? 0) > 0) return { text: t('statusReconnecting'), tone: 'warn' }
      if (s.stage === 'handshake') return { text: t('statusHandshakeFailed'), tone: 'warn' }
      if (credentialErrorOf(s)) return { text: t('statusCredentialError'), tone: 'warn' }
      return { text: t('statusNoCredentials'), tone: 'warn' }
    }

    function stripInfo(s, t) {
      if (s.testing) return { text: t('stripTesting'), tone: 'info' }
      if (isTestFailed(s)) return { text: t('stripTestFailed'), tone: 'warn' }
      if (s.stage === 'bridge') return { text: t('stripPortBusy'), tone: 'warn' }
      if (credentialErrorOf(s)) return { text: t('stripCredentialError'), tone: 'warn' }
      if ((s.reconnectFailures ?? 0) > 0) return { text: t('stripReconnecting'), tone: 'warn' }
      if (s.stage === 'handshake') return { text: t('stripHandshakeFailed'), tone: 'warn' }
      if (!s.ok) return { text: t('stripOff'), tone: 'warn' }
      const c = s.credit
      if (s.checkin?.available && s.checkin.claimable) {
        return { text: t('stripCheckinTail', { tail: c ? t('stripRemainTail', { remain: c.remain }) : '' }), tone: 'info' }
      }
      if (!c && s.creditError) return { text: t('stripQuotaError'), tone: 'info' }
      return { text: c ? t('stripRemaining', { remain: c.remain }) : t('stripReady'), tone: 'good' }
    }

    function modelsSourceLabel(s, t) {
      if (s.modelsSource === 'gateway') return t('modelsGateway')
      if (s.modelsSource === 'cache') return t('modelsCached')
      return t('modelsNotFetched')
    }

    function formatLocalTime(value) {
      const date = new Date(value)
      return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString()
    }

    function checkinText(s, t) {
      const ck = s.checkin
      if (ck) {
        if (!ck.available) return t('checkinUnavailable')
        if (ck.claimable) return t('checkinTodayClaimable')
        switch (ck.status) {
          case 'ELIGIBLE': return t('checkinAvailable')
          case 'CLAIMED': return t('checkinPending')
          case 'CONFIRMED': return t('checkinConfirmed')
          case 'CONSUMED': return t('checkinConsumed')
          default: return ck.status ? String(ck.status) : '-'
        }
      }
      return s.checkinError ? t('checkinQueryFailed') : t('checkinNotFetched')
    }

    function rewardText(s, t) {
      const ck = s.checkin
      if (!ck?.available) return '-'
      if (ck.amount > 0) return `${ck.amount} ${ck.unit === 'CREDIT' ? t('creditUnit') : ck.unit}`
      if (ck.claimable) return t('checkinPendingClaim')
      return t('checkinClaimed')
    }

    function creditCaption(s, t) {
      if (s.credit) {
        let caption = t('creditCaption', { total: s.credit.total, used: s.credit.used })
        if (s.credit.expiring) caption += t('creditExpiring', { expiring: s.credit.expiring })
        return caption
      }
      if (s.creditError) return t('creditQueryFailed', { error: String(s.creditError).slice(0, 40) })
      if (!s.configured) return t('statusNoCredentials')
      return t('creditRefreshing')
    }

    const STEP_NAME_KEYS = {
      凭证: 'stepCredentials',
      密钥协商: 'stepHandshake',
      模型清单: 'stepModels',
      额度: 'stepCredit',
      签到: 'stepCheckin',
    }

    function stepLabel(name, t) {
      const key = STEP_NAME_KEYS[String(name ?? '')]
      return key ? t(key) : String(name ?? '')
    }

    function errorTextOf(s, t) {
      if (credentialErrorOf(s)) return String(s.error).slice(0, 200)
      if (isTestFailed(s)) {
        const bad = (s.test.steps ?? []).find((x) => !x.ok)
        return bad ? `${stepLabel(bad.name, t)}${bad.detail ? `${t('separator')}${String(bad.detail).slice(0, 150)}` : ''}` : ''
      }
      const softStep = s.test?.stale ? null : (s.test?.steps ?? []).find((x) => x.optional && !x.ok)
      if (softStep) return `${stepLabel(softStep.name, t)}${t('separator')}${String(softStep.detail ?? '').slice(0, 150)}`
      if (s.creditError) return t('errorCreditPrefix') + String(s.creditError).slice(0, 150)
      if (s.checkinError) return t('errorCheckinPrefix') + String(s.checkinError).slice(0, 150)
      if ((s.heartbeatFailures ?? 0) > 0 && s.heartbeatError) return t('errorHeartbeatPrefix') + String(s.heartbeatError).slice(0, 150)
      return ''
    }

    function actionError(result, t) {
      switch (result?.error) {
        case 'missing_credentials': return t('toastMissingCredentials')
        case 'invalid_credentials': return t('toastInvalidCredentials')
        case 'model_gone': return t('toastModelGone')
        case 'no_models': return t('toastNoModels')
        case 'save_failed': return t('toastSaveFailed', { message: result.message ?? '' })
        default: return t('toastRequestFailed', { message: result?.message ?? result?.error ?? '' })
      }
    }

    // ── 客户端状态源 ─────────────────────────────────────────
    function createStore() {
      let state = { loading: true, data: null, error: null, busy: '' }
      const listeners = new Set()
      let disposed = false
      let pollTimer = null
      let refreshSeq = 0

      const emit = (patch) => {
        state = { ...state, ...patch }
        for (const listener of [...listeners]) {
          try {
            listener()
          } catch {}
        }
      }
      const subscribe = (listener) => {
        listeners.add(listener)
        return () => listeners.delete(listener)
      }
      const getSnapshot = () => state

      async function request(path, options) {
        const response = await fetch(API + path, { credentials: 'same-origin', ...options })
        let body = null
        try {
          body = await response.json()
        } catch {}
        if (!response.ok) {
          const detail = body?.message ?? body?.error
          const error = new Error(detail ? `${response.status} ${detail}` : `HTTP ${response.status}`)
          error.status = response.status
          throw error
        }
        return body
      }

      async function refresh() {
        const seq = ++refreshSeq
        try {
          const data = await request('/status', { headers: { accept: 'application/json' } })
          if (disposed || seq !== refreshSeq) return
          emit({ loading: false, data, error: null })
        } catch (error) {
          if (disposed || seq !== refreshSeq) return
          emit({ loading: false, error: String(error?.message ?? error) })
        }
      }

      async function act(action, payload = {}) {
        const busy = action === 'toggleModel' ? `${action}:${payload?.id ?? ''}` : action
        emit({ busy })
        try {
          const result = await request('/action', {
            method: 'POST',
            headers: { 'content-type': 'application/json', accept: 'application/json' },
            body: JSON.stringify({ ...payload, action }),
          })
          emit({ busy: '' })
          void refresh()
          return result
        } catch (error) {
          emit({ busy: '' })
          return { ok: false, error: 'request_failed', message: String(error?.message ?? error) }
        }
      }

      function startPolling() {
        disposed = false
        if (pollTimer !== null) return
        void refresh()
        pollTimer = setInterval(() => {
          void refresh()
        }, 3000)
      }

      function stopPolling() {
        disposed = true
        if (pollTimer !== null) {
          clearInterval(pollTimer)
          pollTimer = null
        }
      }

      return { subscribe, getSnapshot, refresh, act, startPolling, stopPolling }
    }

    const store = createStore()
    function useStore() {
      return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot)
    }

    // ── 小部件 ───────────────────────────────────────────────
    function SidebarIcon({ size }) {
      const pixels = Number.isFinite(size) && size > 0 ? size : 18
      return e(
        'svg',
        {
          xmlns: 'http://www.w3.org/2000/svg',
          width: pixels,
          height: pixels,
          viewBox: '0 0 36 36',
          'aria-hidden': true,
          style: { display: 'block', flex: 'none' },
        },
        e('rect', { x: 2, y: 2, width: 32, height: 32, rx: 9, fill: '#1463cc' }),
        e('circle', { cx: 18, cy: 18, r: 11.5, fill: 'none', stroke: '#ffffff', strokeOpacity: 0.35, strokeWidth: 1.3 }),
        e('path', { d: 'M10.2 24V13.2l5.1 4.3 2.7-2.4 2.7 2.4 5.1-4.3V24', fill: 'none', stroke: '#ffffff', strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round' }),
        e('circle', { cx: 10.2, cy: 24, r: 1.9, fill: '#ffffff' }),
        e('circle', { cx: 25.8, cy: 24, r: 1.9, fill: '#ffffff' }),
        e('circle', { cx: 18, cy: 15.1, r: 1.7, fill: '#ffffff' }),
      )
    }

    function StatusChip({ t, openPanel }) {
      const snapshot = useStore()
      const info = snapshot.data
        ? stripInfo(snapshot.data, t)
        : snapshot.error
          ? { text: t('stripLoadFailed'), tone: 'error' }
          : { text: t('stripLoading'), tone: 'info' }
      return e(
        'div',
        { className: 'mdc-strip-wrap' },
        e(Styles),
        e(
          'button',
          {
            type: 'button',
            className: 'mdc-chip',
            title: `${t('panelTitle')} — ${info.text}`,
            'aria-label': `${t('panelTitle')}: ${info.text}`,
            onClick: () => openPanel?.(),
          },
          e('span', { className: `mdc-dot mdc-dot--${info.tone}`, 'aria-hidden': true }),
          e('span', { className: 'mdc-chip-text' }, info.text),
        ),
      )
    }

    // ── 主面板 ───────────────────────────────────────────────
    function MainPage({ t }) {
      const snapshot = useStore()
      const data = snapshot.data
      const error = snapshot.error
      const busy = snapshot.busy
      const [tab, setTab] = useState('overview')
      const [toast, setToast] = useState(null)
      const toastTimer = useRef(null)
      const [akInput, setAkInput] = useState('')
      const [skInput, setSkInput] = useState('')
      const akRef = useRef(null)
      const focusCredsOnShow = useRef(false)

      useEffect(
        () => () => {
          if (toastTimer.current) clearTimeout(toastTimer.current)
        },
        [],
      )

      useEffect(() => {
        if (tab !== 'creds' || !focusCredsOnShow.current) return
        focusCredsOnShow.current = false
        akRef.current?.focus()
      }, [tab])

      const notify = useCallback((text, tone) => {
        if (toastTimer.current) clearTimeout(toastTimer.current)
        setToast({ text, tone })
        toastTimer.current = setTimeout(() => setToast(null), 5200)
      }, [])

      const onTest = async () => {
        const r = await store.act('test')
        if (!r?.ok) {
          notify(actionError(r, t), 'warn')
          return
        }
        const result = r.result ?? {}
        const bad = Array.isArray(result.steps) ? result.steps.find((x) => !x.ok) : undefined
        if (!result.ok) notify(t('toastTestFailed', { name: bad ? stepLabel(bad.name, t) : '-' }), 'warn')
        else if (result.warn && bad) notify(t('toastTestWarn', { name: stepLabel(bad.name, t) }), 'warn')
        else notify(t('toastTestPassed'), 'good')
      }

      const onSync = async () => {
        const r = await store.act('sync')
        if (!r?.ok) {
          notify(actionError(r, t), 'warn')
          return
        }
        const result = r.result ?? {}
        if (!result.ok) notify(t('toastSyncFailed', { message: String(result.error ?? '') }), 'warn')
        else notify(t('toastSyncOk', { count: result.models ?? 0 }), 'good')
      }

      const onCheckin = async () => {
        const r = await store.act('checkin')
        if (!r?.ok) {
          notify(actionError(r, t), 'warn')
          return
        }
        const result = r.result ?? {}
        if (result.available === false) {
          notify(String(result.reason ?? t('checkinUnavailable')), 'warn')
          return
        }
        if (result.claimed === true) {
          notify(t('toastCheckinSuccess', { amount: result.amount ?? 0 }), 'good')
          return
        }
        notify(String(result.reason ?? t('checkinClaimed')).replace(/（.*?）/g, ''), 'info')
      }

      const onAutoCheckin = async () => {
        const r = await store.act('autoCheckin', { enabled: !data.autoCheckin })
        if (!r?.ok) {
          notify(actionError(r, t), 'warn')
          return
        }
        notify(r.enabled ? t('toastAutoOn') : t('toastAutoOff'), r.enabled ? 'good' : 'info')
      }

      const onToggleModel = async (m) => {
        const r = await store.act('toggleModel', { id: m.id })
        if (!r?.ok) {
          notify(actionError(r, t), 'warn')
          return
        }
        notify(r.enabled ? t('toastModelOn', { name: r.name }) : t('toastModelOff', { name: r.name }), r.enabled ? 'good' : 'info')
      }

      const onSave = async (event) => {
        event.preventDefault()
        if (busy) return
        const r = await store.act('saveCredentials', { ak: akInput, sk: skInput })
        if (!r?.ok) {
          notify(actionError(r, t), 'warn')
          return
        }
        setAkInput('')
        setSkInput('')
        notify(r.verified ? t('toastSavedVerified') : t('toastSavedTestFailed'), r.verified ? 'good' : 'warn')
      }

      if (!data) {
        return e(
          'div',
          { className: 'mdc-root' },
          e(Styles),
          e(
            'div',
            { className: 'mdc-page' },
            e(
              'div',
              { className: 'mdc-empty' },
              error ? t('loadError', { message: error }) : t('loading'),
            ),
          ),
        )
      }

      const s = data
      const info = statusInfo(s, t)
      const errText = errorTextOf(s, t)
      const steps = (s.test?.steps ?? []).filter((x) => x.ok || !s.test?.stale)
      const models = Array.isArray(s.modelList) ? s.modelList : []
      const enabledCount = models.filter((m) => m.enabled).length
      const totalModels = Number.isFinite(Number(s.models)) ? Number(s.models) : models.length
      const statusBadge = e(
        'span',
        { className: `mdc-badge mdc-tone--${info.tone}` },
        e('span', { className: 'mdc-dot', 'aria-hidden': true }),
        info.text,
      )

      const field = (label, value) =>
        e(
          'div',
          { className: 'mdc-field' },
          e('span', { className: 'mdc-field-label' }, label),
          e('div', { className: 'mdc-field-value' }, value),
        )

      const tabButton = (id, label) =>
        e(
          'button',
          {
            key: id,
            type: 'button',
            role: 'tab',
            id: `mdc-tab-${id}`,
            'aria-selected': tab === id,
            className: 'mdc-tab',
            tabIndex: tab === id ? 0 : -1,
            onClick: () => setTab(id),
            onKeyDown: (event) => {
              if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
              event.preventDefault()
              const next = id === 'overview' ? 'creds' : 'overview'
              setTab(next)
              document.getElementById(`mdc-tab-${next}`)?.focus()
            },
          },
          label,
        )

      const connection = e(
        'section',
        { className: 'mdc-card', key: 'connection' },
        e('div', { className: 'mdc-card-head' }, e('h2', { className: 'mdc-card-title' }, t('connectionTitle'))),
        e(
          'div',
          { className: 'mdc-grid' },
          field(t('status'), statusBadge),
          field(t('credentialsField'), s.configured ? t('credConfigured') : t('credNotConfigured')),
          field(t('ak'), s.ak ? e('span', { className: 'mdc-code' }, s.ak) : '-'),
          field(t('sts'), s.stsUntil ? formatLocalTime(s.stsUntil) : s.ok ? t('stsNotNeeded') : '-'),
          field(t('bridgeLabel'), e('span', { className: 'mdc-code' }, `127.0.0.1:${s.port}`)),
          field(t('modelsField'), `${enabledCount}/${totalModels} · ${modelsSourceLabel(s, t)}`),
        ),
        errText ? e('div', { className: 'mdc-error' }, errText) : null,
        e(
          'div',
          { className: 'mdc-actions' },
          e(
            'button',
            {
              type: 'button',
              className: 'mdc-button mdc-button--primary',
              disabled: Boolean(busy),
              onClick: () => {
                focusCredsOnShow.current = true
                setTab('creds')
              },
            },
            t('fillCredentials'),
          ),
          e(
            'button',
            { type: 'button', className: 'mdc-button', disabled: Boolean(busy) || !s.configured, onClick: () => void onTest() },
            busy === 'test' || s.testing ? t('testing') : t('testConnection'),
          ),
          e(
            'button',
            { type: 'button', className: 'mdc-button', disabled: Boolean(busy) || !s.configured, onClick: () => void onSync() },
            busy === 'sync' ? t('syncing') : t('syncModels'),
          ),
        ),
      )

      const quota = e(
        'section',
        { className: 'mdc-card', key: 'quota' },
        e('div', { className: 'mdc-card-head' }, e('h2', { className: 'mdc-card-title' }, t('quota'))),
        e(
          'div',
          { className: 'mdc-metric' },
          e('span', { className: 'mdc-metric-value' }, s.credit ? String(s.credit.remain) : '-'),
          e('span', { className: 'mdc-metric-caption' }, creditCaption(s, t)),
        ),
      )

      const checkin = e(
        'section',
        { className: 'mdc-card', key: 'checkin' },
        e('div', { className: 'mdc-card-head' }, e('h2', { className: 'mdc-card-title' }, t('checkinDaily'))),
        e(
          'div',
          { className: 'mdc-grid' },
          field(t('todayCheckin'), checkinText(s, t)),
          field(t('checkinReward'), rewardText(s, t)),
          field(t('autoCheckinLabel'), s.autoCheckin ? t('autoCheckinOn') : t('autoCheckinOff')),
        ),
        e(
          'div',
          { className: 'mdc-actions' },
          e(
            'button',
            { type: 'button', className: 'mdc-button', disabled: Boolean(busy) || !s.configured, onClick: () => void onCheckin() },
            busy === 'checkin' ? t('checkingIn') : t('checkinNow'),
          ),
          e(
            'button',
            {
              type: 'button',
              role: 'switch',
              'aria-checked': Boolean(s.autoCheckin),
              className: 'mdc-button mdc-switch',
              disabled: Boolean(busy),
              onClick: () => void onAutoCheckin(),
            },
            e(
              'span',
              { className: 'mdc-switch-track', 'aria-hidden': true },
              e('span', { className: 'mdc-switch-thumb' }),
            ),
            `${t('autoCheckinLabel')} · ${s.autoCheckin ? t('autoCheckinOn') : t('autoCheckinOff')}`,
          ),
        ),
      )

      const stepsCard = steps.length
        ? e(
            'section',
            { className: 'mdc-card', key: 'steps' },
            e('div', { className: 'mdc-card-head' }, e('h2', { className: 'mdc-card-title' }, t('testResult'))),
            e(
              'ul',
              { className: 'mdc-steps' },
              steps.map((x, index) =>
                e(
                  'li',
                  { key: `${x.name ?? 'step'}-${index}`, className: `mdc-step ${x.ok ? 'mdc-step--ok' : 'mdc-step--bad'}` },
                  e('span', { className: 'mdc-step-icon', 'aria-hidden': true }, x.ok ? '✓' : '✕'),
                  e(
                    'span',
                    null,
                    e('span', { className: 'mdc-step-label' }, stepLabel(x.name, t)),
                    x.detail ? e('span', { className: 'mdc-step-detail' }, String(x.detail)) : null,
                  ),
                ),
              ),
            ),
          )
        : null

      const modelsCard = e(
        'section',
        { className: 'mdc-card', key: 'models' },
        e(
          'div',
          { className: 'mdc-card-head' },
          e('h2', { className: 'mdc-card-title' }, `${t('modelsTitle')} · ${enabledCount}/${totalModels}`),
          e('span', { className: 'mdc-tag' }, modelsSourceLabel(s, t)),
        ),
        e('p', { className: 'mdc-card-note' }, t('modelsHint')),
        models.length === 0
          ? e('div', { className: 'mdc-empty' }, t('modelsEmpty'))
          : e(
              'div',
              { className: 'mdc-models' },
              models.map((m) =>
                e(
                  'div',
                  { key: m.id, className: 'mdc-model' },
                  e(
                    'div',
                    { className: 'mdc-model-main' },
                    e(
                      'div',
                      { className: 'mdc-model-name' },
                      e('span', null, m.name ?? m.id),
                      m.ratio ? e('span', { className: 'mdc-tag' }, m.ratio) : null,
                    ),
                    e(
                      'div',
                      { className: 'mdc-model-meta' },
                      t('modelMeta', { id: m.id, context: m.context, images: m.images ? t('modelImages') : '' }),
                      ` · ${t('modelMaxOut', { value: m.maxOutput })}`,
                    ),
                  ),
                  e(
                    'div',
                    { className: 'mdc-model-actions' },
                    e('span', { className: `mdc-model-state${m.enabled ? ' mdc-model-state--on' : ''}` }, m.enabled ? t('enabledLabel') : t('disabledLabel')),
                    e(
                      'button',
                      {
                        type: 'button',
                        className: 'mdc-button',
                        role: 'switch',
                        'aria-checked': Boolean(m.enabled),
                        'aria-label': m.name ?? m.id,
                        disabled: Boolean(busy),
                        onClick: () => void onToggleModel(m),
                      },
                      m.enabled ? t('disableModel') : t('enableModel'),
                    ),
                  ),
                ),
              ),
            ),
      )

      const overview = e('div', { className: 'mdc-overview' }, connection, quota, checkin, stepsCard, modelsCard)

      const credentials = e(
        'section',
        { className: 'mdc-card', key: 'credentials' },
        e('div', { className: 'mdc-card-head' }, e('h2', { className: 'mdc-card-title' }, t('credsTitle'))),
        e('p', { className: 'mdc-card-note' }, t('credsHint')),
        e(
          'form',
          { className: 'mdc-form', onSubmit: (event) => void onSave(event) },
          e(
            'label',
            { className: 'mdc-form-row' },
            e('span', { className: 'mdc-label' }, t('akLabel')),
            e('input', {
              className: 'mdc-input',
              type: 'text',
              name: 'ak',
              value: akInput,
              placeholder: t('akPlaceholder'),
              required: true,
              maxLength: 200,
              autoComplete: 'off',
              spellCheck: false,
              disabled: Boolean(busy),
              ref: akRef,
              onChange: (event) => setAkInput(event.target.value),
            }),
          ),
          e(
            'label',
            { className: 'mdc-form-row' },
            e('span', { className: 'mdc-label' }, t('skLabel')),
            e('input', {
              className: 'mdc-input',
              type: 'password',
              name: 'sk',
              value: skInput,
              placeholder: t('skPlaceholder'),
              required: true,
              maxLength: 256,
              autoComplete: 'new-password',
              spellCheck: false,
              disabled: Boolean(busy),
              onChange: (event) => setSkInput(event.target.value),
            }),
          ),
          e(
            'div',
            { className: 'mdc-form-foot' },
            e(
              'button',
              { type: 'submit', className: 'mdc-button mdc-button--primary', disabled: Boolean(busy) },
              busy === 'saveCredentials' ? t('saving') : t('saveAndVerify'),
            ),
          ),
        ),
        e('div', { className: 'mdc-grid' }, field(t('currentAk'), s.ak ? e('span', { className: 'mdc-code' }, s.ak) : '-'), field(t('status'), info.text)),
        e('p', { className: 'mdc-card-note mdc-code' }, t('configLocation')),
        errText ? e('div', { className: 'mdc-error' }, `${t('recentError')}${t('separator')}${errText}`) : null,
      )

      return e(
        'div',
        { className: 'mdc-root' },
        e(Styles),
        e(
          'div',
          { className: 'mdc-page' },
          e(
            'div',
            { className: 'mdc-header' },
            e(
              'div',
              null,
              e('h1', { className: 'mdc-title' }, t('panelTitle')),
              e('p', { className: 'mdc-sub' }, t('panelSubtitle')),
            ),
            e(
              'div',
              { className: 'mdc-actions' },
              e('span', { className: `mdc-badge mdc-tone--${info.tone}` }, e('span', { className: 'mdc-dot', 'aria-hidden': true }), info.text),
              e('button', { type: 'button', className: 'mdc-button', onClick: () => void store.refresh() }, t('refresh')),
            ),
          ),
          e(
            'div',
            { className: 'mdc-tabs', role: 'tablist', 'aria-label': t('panelTitle') },
            tabButton('overview', t('tabOverview')),
            tabButton('creds', t('tabCredentials')),
          ),
          error ? e('div', { className: 'mdc-banner mdc-banner--error', role: 'status' }, t('loadError', { message: error })) : null,
          e(
            'div',
            { className: 'mdc-toast-slot', role: 'status', 'aria-live': 'polite' },
            toast ? e('div', { className: `mdc-banner mdc-banner--${toast.tone}` }, toast.text) : null,
          ),
          e(
            'div',
            {
              id: `mdc-panel-${tab}`,
              role: 'tabpanel',
              'aria-labelledby': `mdc-tab-${tab}`,
              style: { display: 'flex', flexDirection: 'column', gap: '14px' },
            },
            tab === 'overview' ? overview : credentials,
          ),
        ),
      )
    }

    return {
      inject: ['slots', 'locale', 'layout'],
      apply(ctx) {
        if (typeof ctx.effect === 'function') {
          ctx.effect(() => ctx.locale.register(NS, { zh: ZH, en: EN }), 'dshgo-connect-madao-desktop: 文案')
          ctx.effect(
            () => {
              store.startPolling()
              return () => store.stopPolling()
            },
            'dshgo-connect-madao-desktop: 状态轮询',
          )
        } else {
          ctx.locale.register(NS, { zh: ZH, en: EN })
          store.startPolling()
        }

        const t = ctx.locale.bind(NS)

        ctx.slots.inject('sidebar.panellist', () =>
          ctx.slots.register(
            { name: 'sidebar.panellist', id: PANEL_ID, order: 20, locale: NS, label: () => t('panelTitle') },
            SidebarIcon,
          ),
        )
        ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: PANEL_ID, locale: NS }, MainPage))
        ctx.slots.inject('conversation.composer.dock', () =>
          ctx.slots.register(
            {
              name: 'conversation.composer.dock',
              id: 'dshgo-connect-madao-status',
              order: 30,
              locale: NS,
              inject: () => ({ openPanel: () => ctx.layout.selectPanel(PANEL_ID) }),
            },
            StatusChip,
          ),
        )
      },
    }
  },
})
