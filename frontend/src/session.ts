import {computed, onBeforeUnmount, onMounted, ref, shallowRef} from 'vue'
import {api, ApiError, downloadExperiment, errorMessage, filePayload} from './api'
import {documentLocation, findDocumentCourse} from './documentRoute'
import type {Act, Catalog, Open, Page, State, Segment} from './types'

type Snapshot = Omit<State, 'product' | 'counter_windows'> & (
  {product: State['product']; product_delta?: never} |
  {product?: never; product_delta: {start: number; segments: Segment[]}}
) & (
  {counter_windows: State['counter_windows']; counter_windows_delta?: never} |
  {counter_windows?: never; counter_windows_delta: Record<string, {start: number; windows: State['counter_windows'][string]}>}
)

function stable<T>(previous: T, next: T): T {
  return JSON.stringify(previous) === JSON.stringify(next) ? previous : next
}
function pageName(hash: string): Page {
  return hash === 'instrument' || hash === 'records' || hash === 'materials' ? hash : 'setup'
}
export function useSession() {
  const state = shallowRef<State | null>(null)
  const catalog = shallowRef<Catalog>()
  const page = ref<Page>('setup'), error = ref(''), message = ref('')
  const confirmation = shallowRef<{id: number; file?: File} | null>(null)
  const confirming = computed(() => confirmation.value !== null)
  const replacing = computed(() => !!confirmation.value?.file)
  let dismissedConfirmationId: number | null = null
  let tail: Promise<unknown> = Promise.resolve(), pending = 0, revision = 0, polling = false
  let interval: number
  let pollError = ''

  function accept(next: Snapshot) {
    const prev = state.value?.id === next.id ? state.value : null
    let product = next.product
    if (!product) {
      if (!prev || !next.product_delta) throw Error('测量记录已变更，请刷新实验。')
      const {start, segments} = next.product_delta
      product = segments.length || start !== prev.product.segments.length
        ? {...prev.product, segments: prev.product.segments.slice(0, start).concat(segments)} : prev.product
    }
    let counterWindows = next.counter_windows
    if (!counterWindows) {
      if (!prev || !next.counter_windows_delta) throw Error('计数窗记录已改变，请刷新实验。')
      counterWindows = prev.counter_windows
      for (const [device, change] of Object.entries(next.counter_windows_delta)) {
        const previous = counterWindows[device] ?? []
        if (change.start < 0 || change.start > previous.length) throw Error('计数窗记录已改变，请刷新实验。')
        if (counterWindows === prev.counter_windows) counterWindows = {...counterWindows}
        counterWindows[device] = previous.slice(0, change.start).concat(change.windows)
      }
    }
    if (prev) {
      next.definition = prev.definition
      next.settings = stable(prev.settings, next.settings)
      next.analysis = stable(prev.analysis, next.analysis)
      next.calibration = stable(prev.calibration, next.calibration)
      next.calibration_context = stable(prev.calibration_context, next.calibration_context)
      next.readout = stable(prev.readout, next.readout)
      next.particle_flow = stable(prev.particle_flow, next.particle_flow)
    }
    const accepted = {...next, product, counter_windows: counterWindows}
    state.value = accepted
    if (!next.frozen || next.confirmation_id === null) {
      confirmation.value = null
      dismissedConfirmationId = null
    } else if (confirmation.value?.file && confirmation.value.id !== next.confirmation_id) {
      // The selected file belonged only to the round that another page cancelled.
      confirmation.value = null
      dismissedConfirmationId = next.confirmation_id
    } else if (!confirming.value && next.confirmation_id !== dismissedConfirmationId) {
      // A visible confirmation retains its own round even if another tab starts a new one.
      confirmation.value = {id: next.confirmation_id}
    }
    return accepted
  }
  function serial<T>(fn: () => Promise<T>) {
    pending++
    revision++
    const job = tail.then(fn).finally(() => pending--)
    tail = job.catch(() => {})
    return job
  }
  async function report(fn: () => Promise<unknown>) {
    error.value = ''
    try { await fn() } catch (e) { error.value = errorMessage(e) }
  }
  async function action(name: string, fields: Record<string, unknown> = {}, session = state.value?.id) {
    const s = state.value
    if (!s || s.id !== session) throw Error('实验已变更，请重新执行操作。')
    const next = await api<Snapshot | null>('action', {session: s.id, product_cursor: s.product_cursor, window_cursor: s.window_cursor, action: name, ...fields})
    return next ? accept(next) : null
  }
  const act: Act = (name, fields, session = state.value?.id) => {
    return serial(() => action(name, fields, session))
  }
  function labUrl() { return '/lab/' + encodeURIComponent(state.value!.experiment) + '/#' + page.value }
  function setPage(tab: Page) {
    if (page.value !== tab) message.value = ''
    page.value = tab
    history.replaceState({id: state.value!.id, page: tab}, '', labUrl())
  }
  function enter(next: Snapshot, tab: Page) {
    accept(next)
    page.value = tab
    error.value = message.value = ''
    document.title = next.definition.title + ' · Nuclemu'
  }
  async function loadCatalog() { catalog.value = await api<Catalog>('catalog') }
  function open(args: Open) {
    return serial(async () => {
      if (state.value) return
      const next = await api<Snapshot>('open', args)
      enter(next, 'setup')
      history.pushState({id: next.id, page: page.value}, '', labUrl())
    })
  }
  function openPackage(file: File) {
    return serial(async () => {
      if (state.value) throw Error('请先退出当前实验，再打开实验文件。')
      const next = await api<Snapshot>('open_package', {file: await filePayload(file)})
      enter(next, 'instrument')
      history.pushState({id: next.id, page: 'instrument'}, '', labUrl())
    })
  }
  function askExit(file?: File) {
    const session = state.value?.id
    return serial(async () => {
      if (!state.value || confirming.value) return
      const frozen = await action('freeze', {}, session)
      if (frozen?.confirmation_id == null) return
      dismissedConfirmationId = null
      confirmation.value = {id: frozen.confirmation_id, file}
    })
  }
  async function confirmationAction(name: string, fields: Record<string, unknown>, session: string | undefined, round: number | null) {
    try { await action(name, {...fields, confirmation_id: round}, session) }
    catch (e) {
      if (e instanceof ApiError && e.status === 400 && session && state.value?.id === session) {
        const latest = await api<Snapshot>('state?session=' + encodeURIComponent(session)).catch(() => null)
        if (latest && latest.confirmation_id !== round) {
          accept(latest)
          dismissedConfirmationId = latest.confirmation_id
          confirmation.value = null
        }
      }
      throw e
    }
  }
  async function downloadForExit() {
    const session = state.value?.id, round = confirmation.value
    if (!session || !round) return false
    await downloadExperiment(session, round.id)
    return session === state.value?.id && round === confirmation.value
  }
  function cancelExit() {
    const session = state.value?.id, round = confirmation.value
    return serial(async () => {
      if (!round || round !== confirmation.value) return
      await confirmationAction('continue', {}, session, round.id)
    })
  }
  function finish() {
    const session = state.value?.id, round = confirmation.value
    return serial(async () => {
      if (!session || !round || round !== confirmation.value) return
      if (round.file) {
        const next = await api<Snapshot>('replace_package', {
          session, confirmation_id: round.id, save: false, file: await filePayload(round.file),
        })
        enter(next, 'instrument')
        history.replaceState({id: next.id, page: 'instrument'}, '', labUrl())
        return
      }
      await confirmationAction('discard', {}, session, round.id)
      state.value = null
      confirmation.value = null
      dismissedConfirmationId = null
      document.title = 'Nuclemu · 核物理实验台'
      history.replaceState(null, '', '/')
      await loadCatalog()
    })
  }
  async function boot() {
    const requestedDocument = documentLocation().primary
    const [menu, active] = await Promise.all([
      api<Catalog>('catalog'),
      requestedDocument ? null : api<Snapshot | null>('state'),
    ])
    const hasDocument = () => !!findDocumentCourse(menu, documentLocation().primary)
    if (hasDocument()) {
      catalog.value = menu
      return
    }
    const s = requestedDocument ? await api<Snapshot | null>('state') : active
    if (s && !hasDocument()) {
      const tab = pageName(location.hash.slice(1))
      if (history.state?.id !== s.id) history.replaceState(null, '', '/')
      enter(s, tab)
      if (history.state?.id === s.id) setPage(tab)
      else history.pushState({id: s.id, page: tab}, '', labUrl())
    } else if (location.pathname !== '/') history.replaceState(null, '', '/')
    catalog.value = menu
  }
  function navigate() {
    if (!state.value) {
      if (location.pathname !== '/') history.replaceState(null, '', '/')
    } else if (location.pathname === '/lab/' + encodeURIComponent(state.value.experiment) + '/') {
      setPage(pageName(location.hash.slice(1)))
    } else {
      history.pushState({id: state.value.id, page: page.value}, '', labUrl())
      void report(askExit)
    }
  }
  function suspend() {
    if (state.value) navigator.sendBeacon('/api/action',
      new Blob([JSON.stringify({action: 'suspend', session: state.value.id})], {type: 'application/json'}))
  }
  function resume(e: PageTransitionEvent) {
    if (e.persisted) void poll()
  }
  async function poll() {
    const current = state.value
    if (!current || pending || polling || document.hidden) return
    const tag = revision
    polling = true
    try {
      const query = new URLSearchParams({session: current.id, product_cursor: current.product_cursor, window_cursor: current.window_cursor})
      const result = await api<Snapshot>('state?' + query)
      if (revision === tag && state.value?.id === current.id) {
        accept(result)
        if (error.value === pollError) error.value = ''
        pollError = ''
      }
    } catch (e) {
      if (revision === tag) {
        pollError = errorMessage(e)
        error.value = pollError
        if (e instanceof ApiError && e.status === 400) {
          // Another tab may have closed this session. Return to the catalogue
          // without applying its queued commands to a different session.
          const server = await api<{id: string} | null>('state').catch(() => undefined)
          if (server !== undefined && server?.id !== current.id && revision === tag) {
            state.value = null
            confirmation.value = null
            dismissedConfirmationId = null
            document.title = 'Nuclemu · 核物理实验台'
            history.replaceState(null, '', '/')
            await report(loadCatalog)
            error.value = '此实验已在其他页面退出。'
          }
        }
      }
    } finally { polling = false }
  }
  onMounted(() => {
    void report(() => serial(boot))
    window.addEventListener('popstate', navigate)
    window.addEventListener('pageshow', resume)
    window.addEventListener('pagehide', suspend)
    interval = window.setInterval(poll, 450)
  })
  onBeforeUnmount(() => {
    window.clearInterval(interval)
    window.removeEventListener('pagehide', suspend)
    window.removeEventListener('pageshow', resume)
    window.removeEventListener('popstate', navigate)
  })
  return {state, catalog, page, confirming, replacing, message, error, act, report, open, openPackage, askExit, downloadForExit, cancelExit, finish, setPage}
}
