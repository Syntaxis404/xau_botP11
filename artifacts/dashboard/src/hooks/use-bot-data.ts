import { useState, useEffect, useCallback, useRef } from 'react';
import type { StabilityData } from '@/components/StabilityDashboard';
import type { ForwardTestingData } from '@/components/ForwardTestingPanel';
import type { CalibrationData }    from '@/components/AiCalibrationPanel';
import type { TradeQualityData }   from '@/components/TradeQualityPanel';
import type { OvertradingData }    from '@/components/OvertradingPanel';
import type { ExecutionAnalyticsData } from '@/components/ExecutionAnalyticsPanel';

// Adaptive Optimization type (from adaptive_optimizer.py)
export interface AdaptiveOptimizationData {
  updated_at: string | null;
  data_points: number;
  optimization_score: number;
  optimization_status: string;
  recent_win_rate: number | null;
  score_threshold: {
    current: number;
    optimal: number;
    confidence: string;
    avg_win_score: number | null;
    avg_loss_score: number | null;
    separation: number | null;
  };
  regime_analysis: {
    regime: string; trades: number; win_rate: number | null; pnl_usd: number; verdict: string;
  }[];
  session_analysis: {
    session: string; trades: number; win_rate: number | null; pnl_usd: number; verdict: string;
  }[];
  volatility_analysis: {
    volatility: string; trades: number; win_rate: number | null; pnl_usd: number;
  }[];
  risk_mode: {
    current: string; suggested: string | null; lot_multiplier: number; sl_multiplier: number;
  };
  suggested_actions: {
    type: string; parameter: string; current: unknown; suggested: unknown;
    confidence: string; reason: string; impact: string;
  }[];
  _stale?: boolean;
}

// ── Analytics types ────────────────────────────────────────────────────────────

export interface AnalyticsGroupRow {
  key: string;
  trades: number;
  wins: number;
  losses: number;
  win_rate: number;
  net_pnl: number;
}

export interface AnalyticsPeriodRow {
  key: string;
  net_pnl: number;
  trades: number;
  wins: number;
  losses: number;
  win_rate: number;
}

export interface EquityCurvePoint {
  time: string;
  equity: number;
  trade_id: number | null;
  result: string | null;
  pnl: number;
}

export interface AnalyticsRecentTrade {
  id: number | null;
  signal: string | null;
  result: string | null;
  entry_price: number | null;
  close_price: number | null;
  pnl_usd: number;
  session: string | null;
  strategy: string | null;
  regime: string | null;
  score: number | null;
  atr: number | null;
  holding_minutes: number | null;
  computed_rr: number | null;
  opened_at: string | null;
  closed_at: string | null;
}

export interface AnalyticsScoreStats {
  scored_trades: number;
  avg_score: number | null;
  avg_score_wins: number | null;
  avg_score_losses: number | null;
  by_grade: { grade: string; count: number }[];
}

export interface AnalyticsData {
  total_trades: number;
  wins: number;
  losses: number;
  win_rate: number;
  gross_profit: number;
  gross_loss: number;
  net_pnl: number;
  avg_profit: number;
  avg_loss: number;
  profit_factor: number;
  expectancy: number;
  sharpe_ratio: number | null;
  avg_rr: number | null;
  avg_holding_minutes: number | null;
  min_holding_minutes: number | null;
  max_holding_minutes: number | null;
  max_drawdown_usd: number;
  max_drawdown_pct: number;
  peak_equity: number;
  current_equity: number;
  current_streak: number;
  current_streak_type: "WIN" | "LOSS" | "NONE";
  max_consecutive_wins: number;
  max_consecutive_losses: number;
  best_session: string | null;
  by_session: AnalyticsGroupRow[];
  best_hour: string | null;
  by_hour: AnalyticsGroupRow[];
  by_signal: AnalyticsGroupRow[];
  best_regime: string | null;
  by_regime: AnalyticsGroupRow[];
  by_strategy: AnalyticsGroupRow[];
  by_week: AnalyticsPeriodRow[];
  by_month: AnalyticsPeriodRow[];
  equity_curve: EquityCurvePoint[];
  recent_trades: AnalyticsRecentTrade[];
  score_stats: AnalyticsScoreStats;
  _stale?: boolean;
}

export interface BacktestStatus {
  status: "idle" | "running" | "complete" | "error";
  message?: string;
  started_at?: string;
  completed_at?: string;
  error?: string;
  params?: Record<string, unknown>;
  total_trades?: number;
  wins?: number;
  losses?: number;
  win_rate?: number;
  net_pnl?: number;
  profit_factor?: number;
  expectancy?: number;
  sharpe_ratio?: number | null;
  max_drawdown_usd?: number;
  max_drawdown_pct?: number;
  by_session?: AnalyticsGroupRow[];
  by_signal?: AnalyticsGroupRow[];
  equity_curve?: EquityCurvePoint[];
  by_month?: AnalyticsPeriodRow[];
  result?: AnalyticsData | null;
}

type HealthStatus = "healthy" | "degraded" | "critical" | "recovering" | "stopped" | "paused";
type Direction = "BUY" | "SELL";

export interface RuntimeData {
  health: HealthStatus;
  status: string;
  uptime: string;
  uptime_seconds: number;
  loop_alive: boolean;
  restart_count: number;
  total_crashes: number;
  consecutive_failures: number;
  last_healthy_at: string | null;
  last_crash_at: string | null;
  last_crash_reason: string | null;
  last_cycle_at: string | null;
  paused_at: string | null;
  recent_events: { timestamp: string; type: string; message: string }[];
  recent_crashes: { timestamp: string; reason: string }[];
}

export interface Trade {
  id: string;
  direction: Direction;
  entry_price: number;
  lot_size: number;
  open_time: string;
  strategy: string;
  quality_score: number;
  stop_loss?: number;
  take_profit?: number;
  pnl_usd: number;
}

export interface ClosedTrade extends Omit<Trade, 'lot_size' | 'quality_score' | 'stop_loss' | 'take_profit' | 'open_time'> {
  exit_price: number;
  outcome: "win" | "loss";
  close_time: string;
}

export interface TradesData {
  open_trades: Trade[];
  closed_trades: ClosedTrade[];
  wins: number;
  losses: number;
  win_rate: number;
  total_pnl: number;
  total_pnl_usd: number;
}

export interface StrategyData {
  wins: number;
  losses: number;
  total_pnl_usd: number;
  user_enabled: boolean;
  effectively_enabled: boolean;
  display_name: string;
  description: string;
  win_rate: number | null;
  total_trades: number;
  last_traded_at: string | null;
  auto_disabled: boolean;
}

export type StrategyMap = Record<string, StrategyData>;

export interface StrategyResponse {
  strategies: StrategyMap;
  active_strategy: string | null;
  last_selection_reason: string | null;
  last_selected_at: string | null;
  last_updated: string | null;
  regime: string | null;
  volatility: string | null;
  regime_label: string | null;
  global_trade_counter: number;
}

export interface CooldownData {
  active: boolean;
  reason: string | null;
  expires_at: string | null;
}

export interface RiskData {
  date: string;
  starting_balance: number;
  daily_pnl: number;
  trades_today: number;
  consecutive_losses: number;
  blocked?: boolean;
  block_reason?: string | null;
  safe_mode?: boolean;
  safe_mode_reason?: string | null;
  safe_mode_activated_at?: string | null;
  daily_loss_usd?: number | null;
  daily_loss_limit_usd?: number;
  daily_loss_limit_pct?: number;
  consecutive_loss_cooldown_until?: string | null;
  consecutive_loss_cooldown_active?: boolean;
  last_spread?: number | null;
  max_spread_points?: number;
  spread_blocked?: boolean;
  session_name?: string | null;
  session_blocked?: boolean;
  session_block_reason?: string | null;
  is_rollover?: boolean;
  max_consecutive_losses?: number;
  adv_updated_at?: string | null;
}

export interface RiskConfig {
  daily_loss_limit_usd: number;
  consecutive_loss_cooldown_minutes: number;
  max_spread_points: number;
  session_protect_enable: boolean;
  rollover_protect_enable: boolean;
  rollover_hour_utc: number;
  rollover_window_minutes: number;
  max_consecutive_losses: number;
  max_daily_drawdown_pct: number;
  max_trades_per_day: number;
  risk_per_trade_pct: number;
}

interface FilterDetail {
  enabled: boolean;
  pass: boolean;
  detail: string;
  [key: string]: unknown;
}

interface SessionFilterDetail {
  enabled: boolean;
  priority: "peak" | "active" | "low" | "dead";
  score: number;
  detail: string;
}

export interface SignalQualityFilters {
  m1_confirmation?:  FilterDetail;
  trend_strength?:   FilterDetail;
  range_detection?:  FilterDetail;
  volatility?:       FilterDetail;
  session_priority?: SessionFilterDetail;
  fake_breakout?:    FilterDetail;
}

export interface SignalQualityData {
  signal:          string | null;
  allowed:         boolean | null;
  block_reasons:   string[];
  composite_score: number | null;
  strategy:        string | null;
  filters:         SignalQualityFilters;
  updated_at:      string | null;
}

export interface RegimeData {
  regime: string;
  volatility: string;
  label: string;
  trend_strength: number;
  consistency: number;
  atr_pct: number;
  atr_ratio: number;
  available: boolean;
}

export interface MarketData {
  price: number;
  rsi_5m: number;
  ema50_1h: number;
  ema200_1h: number;
  ema50_15m: number;
  ema200_15m: number;
  atr: number;
  trend_1h: string;
  trend_15m: string;
  regime: RegimeData;
  _stale?: boolean;
}

export interface ControlData {
  command: "running" | "paused" | "stop" | "emergency_stop";
  requested_at: string | null;
  source: string;
}

export interface ControlResult {
  success: boolean;
  message?: string;
  error?: string;
}

export interface ActivityEvent {
  id: string;
  ts: string;
  type: string;
  label: string;
  detail: string;
  severity: "info" | "success" | "warning" | "error";
}

export interface ActivityLog {
  events: ActivityEvent[];
}

export interface EnvPackage {
  name: string;
  pip_name: string;
  import_name: string;
  available: boolean;
  version: string | null;
  critical: boolean;
  installed_this_session: boolean;
  description: string;
}

export interface EnvHealth {
  status: "healthy" | "repaired" | "checking" | "failed" | "unknown";
  checked_at: string | null;
  python_version: string | null;
  packages: EnvPackage[];
  repair_log: string[];
  all_critical_ok: boolean;
}

export interface TelegramStatus {
  connected: boolean;
  token_configured: boolean;
  chat_id_configured: boolean;
  last_alert_at: string | null;
  last_alert_type: string | null;
  error: string | null;
  checked_at: string | null;
}

type ConfigSource = "env" | "saved" | "fallback" | "missing";

interface KeyStatus { source: ConfigSource; masked: string | null; set: boolean; }

export interface SetupStatus {
  telegram: {
    token: KeyStatus;
    chat_id: KeyStatus;
    configured: boolean;
    last_validated_at: string | null;
  };
  mt5: {
    login: KeyStatus;
    password: KeyStatus;
    server: KeyStatus;
    configured: boolean;
  };
  missing_critical: string[];
  overall: "complete" | "partial" | "empty";
}

export interface SetupSavePayload {
  telegram_token?: string;
  chat_id?: string;
  mt5_login?: string;
  mt5_password?: string;
  mt5_server?: string;
}

interface Mt5DiagStep { name: string; ok: boolean; message: string; }

export interface Mt5Account {
  login:       number;
  name:        string;
  server:      string;
  currency:    string;
  balance:     number;
  equity:      number;
  margin:      number;
  free_margin: number;
  leverage:    number;
  trade_mode:  string;
  demo:        boolean;
}

export interface Mt5SymbolInfo {
  name:        string;
  description: string;
  bid:         number;
  ask:         number;
  spread:      number;
  digits:      number;
  trade_mode:  number;
  visible:     boolean;
  note?:       string;
}

export interface Mt5Status {
  available:        boolean;
  initialized:      boolean;
  connected:        boolean;
  account_detected: boolean;
  symbol_detected:  boolean;
  mode:             "demo_live" | "simulation" | "unavailable" | "unknown" | "connected_no_account" | "external_windows" | "hybrid";
  reason:           string;
  detail:           string;
  limitation:       string;
  account:          Mt5Account | null;
  symbol_info:      Mt5SymbolInfo | null;
  response_ms:      number | null;
  checked_at:       string | null;
  platform:         string | null;
  steps:            Mt5DiagStep[];
}

export interface AiMarket {
  classification: string | null;
  confidence: number | null;
  bias: string | null;
  risk_level: string | null;
  reasoning: string | null;
  trade_recommendation: string | null;
  scores: Record<string, number> | null;
}

export interface AiTradeFilter {
  signal: string | null;
  approved: boolean | null;
  probability_score: number | null;
  confidence_enhancement: number | null;
  rejection_reasons: string[];
  risk_warnings: string[];
  recommendation: string | null;
  factors: Record<string, number> | null;
}

export interface AiAnomaly {
  detected: boolean;
  type: string;
  severity: string;
  description: string | null;
  spread_zscore: number | null;
  atr_zscore: number | null;
  recommended_action: string;
  window_size: number;
}

export interface AiOptimization {
  available: boolean;
  message: string | null;
  trades_analyzed: number;
  best_hours: number[];
  worst_hours: number[];
  best_sessions: string[];
  best_strategies: string[];
  avg_win_score: number | null;
  avg_loss_score: number | null;
  loss_cluster_detected: boolean;
  recommendations: string[];
  session_win_rates: Record<string, number>;
  strategy_win_rates: Record<string, number>;
}

export interface AiState {
  available: boolean;
  updated_at: string | null;
  cycle_count: number;
  price: number | null;
  signal: string | null;
  session: string | null;
  market: AiMarket;
  trade_filter: AiTradeFilter;
  anomaly: AiAnomaly;
  optimization: AiOptimization;
  _stale?: boolean;
}

export interface AdaptiveState {
  available: boolean;
  risk_mode: string;
  risk_mode_reason: string;
  lot_multiplier: number;
  sl_multiplier: number;
  tp_multiplier: number;
  sl_multiplier_base: number;
  tp_multiplier_base: number;
  dangerous: boolean;
  danger_reason: string | null;
  regime: string | null;
  regime_enhanced: string | null;
  volatility: string | null;
  atr_ratio: number | null;
  consistency: number | null;
  min_score_required: number;
  trade_score: number | null;
  score_gate_passed: boolean | null;
  consecutive_losses: number | null;
  daily_loss_pct: number | null;
  safe_mode: boolean;
  updated_at: string | null;
  _stale?: boolean;
}

export function useBotData() {
  const [runtime, setRuntime]         = useState<RuntimeData | null>(null);
  const [trades, setTrades]           = useState<TradesData | null>(null);
  const [strategyResp, setStrategyResp] = useState<StrategyResponse | null>(null);
  const [cooldown, setCooldown]       = useState<CooldownData | null>(null);
  const [risk, setRisk]               = useState<RiskData | null>(null);
  const [riskConfig, setRiskConfig]   = useState<RiskConfig | null>(null);
  const [market, setMarket]           = useState<MarketData | null>(null);
  const [controlData, setControlData] = useState<ControlData | null>(null);
  const [telegram, setTelegram]       = useState<TelegramStatus | null>(null);
  const [setup, setSetup]             = useState<SetupStatus | null>(null);
  const [mt5Status, setMt5Status]     = useState<Mt5Status | null>(null);
  const [envHealth, setEnvHealth]     = useState<EnvHealth | null>(null);
  const [activityLog, setActivityLog] = useState<ActivityEvent[] | null>(null);
  const [signalQuality, setSignalQuality] = useState<SignalQualityData | null>(null);
  const [stability, setStability]     = useState<StabilityData | null>(null);
  const [analytics, setAnalytics]     = useState<AnalyticsData | null>(null);
  const [backtest, setBacktest]       = useState<BacktestStatus | null>(null);
  const [adaptive, setAdaptive]       = useState<AdaptiveState | null>(null);
  const [aiState, setAiState]         = useState<AiState | null>(null);
  const [forwardTesting, setForwardTesting] = useState<ForwardTestingData | null>(null);
  const [calibration,    setCalibration]    = useState<CalibrationData | null>(null);
  const [tradeQuality,   setTradeQuality]   = useState<TradeQualityData | null>(null);
  const [overtrading,    setOvertrading]    = useState<OvertradingData | null>(null);
  const [optimization,   setOptimization]   = useState<AdaptiveOptimizationData | null>(null);
  const [execAnalytics,  setExecAnalytics]  = useState<ExecutionAnalyticsData | null>(null);
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);
  const [isOffline, setIsOffline]     = useState(false);

  // ── Lifecycle guards ────────────────────────────────────────────────────────
  // isMounted: prevents state updates after component unmounts (avoids insertBefore
  // reconciliation errors caused by React trying to update an unmounted fiber tree).
  // pendingTimers: tracks all scheduled timeouts so they can be cancelled on unmount.
  const isMounted      = useRef(true);
  const pendingTimers  = useRef<ReturnType<typeof setTimeout>[]>([]);

  // scheduleTimeout: safe setTimeout wrapper — guards callback with isMounted check
  // and registers the timer ID so cleanup can cancel it if the component unmounts
  // before the timer fires. No deps needed; reads stable refs at call time.
  const scheduleTimeout = useCallback((fn: () => void, ms: number) => {
    const id = setTimeout(() => {
      // Remove from tracking list
      pendingTimers.current = pendingTimers.current.filter(t => t !== id);
      // Guard: skip if component already unmounted
      if (isMounted.current) fn();
    }, ms);
    pendingTimers.current.push(id);
  }, []);

  // ── Core data fetcher ───────────────────────────────────────────────────────
  // fetchData is stable ([] deps) — it reads isMounted via closure over the
  // stable ref object, so it always sees the current .current value at call time.
  const fetchData = useCallback(async <T,>(endpoint: string, setter: (data: T) => void) => {
    try {
      const res = await fetch(`/api/${endpoint}`);
      if (!res.ok) {
        if (res.status === 404 || res.status === 502 || res.status === 503) {
          if (isMounted.current) setIsOffline(true);
        }
        return;
      }
      const data = await res.json();
      // Guard: never update state after unmount — this is the primary cause of
      // React insertBefore reconciliation errors during rapid state transitions.
      if (isMounted.current) {
        setter(data as T);
        setIsOffline(false);
      }
    } catch (err) {
      if (isMounted.current) {
        console.error(`Failed to fetch ${endpoint}`, err);
      }
    }
  }, []);

  const refreshActivity = useCallback(
    () => fetchData<ActivityLog>('activity', (d) => setActivityLog(d.events)),
    [fetchData]
  );

  useEffect(() => {
    const fetchRuntime       = () => fetchData<RuntimeData>('runtime', setRuntime);
    const fetchTrades        = () => fetchData<TradesData>('trades', setTrades);
    const fetchStrategy      = () => fetchData<StrategyResponse>('strategy', setStrategyResp);
    const fetchCooldown      = () => fetchData<CooldownData>('cooldown', setCooldown);
    const fetchRisk          = () => fetchData<RiskData>('risk', setRisk);
    const fetchRiskConfig    = () => fetchData<RiskConfig>('risk/config', setRiskConfig);
    const fetchMarket        = () => fetchData<MarketData>('market', setMarket);
    const fetchControl       = () => fetchData<ControlData>('bot/control', setControlData);
    const fetchTelegram      = () => fetchData<TelegramStatus>('telegram/status', setTelegram);
    const fetchSetup         = () => fetchData<SetupStatus>('setup/status', setSetup);
    const fetchMt5           = () => fetchData<Mt5Status>('mt5/status', setMt5Status);
    const fetchEnv           = () => fetchData<EnvHealth>('env', setEnvHealth);
    const fetchActivity      = () => fetchData<ActivityLog>('activity', (d) => setActivityLog(d.events));
    const fetchSignalQuality = () => fetchData<SignalQualityData>('signal-quality', setSignalQuality);
    const fetchStability     = () => fetchData<StabilityData>('stability', setStability);
    const fetchAnalytics     = () => fetchData<AnalyticsData>('analytics', setAnalytics);
    const fetchBacktest      = () => fetchData<BacktestStatus>('analytics/backtest', setBacktest);
    const fetchAdaptive      = () => fetchData<AdaptiveState>('adaptive', setAdaptive);
    const fetchAi            = () => fetchData<AiState>('ai', setAiState);
    const fetchForwardTesting = () => fetchData<ForwardTestingData>('forward-testing', setForwardTesting);
    const fetchCalibration    = () => fetchData<CalibrationData>('calibration', setCalibration);
    const fetchTradeQuality   = () => fetchData<TradeQualityData>('trade-quality', setTradeQuality);
    const fetchOvertrading    = () => fetchData<OvertradingData>('overtrading', setOvertrading);
    const fetchOptimization   = () => fetchData<AdaptiveOptimizationData>('optimization', setOptimization);
    const fetchExecAnalytics  = () => fetchData<ExecutionAnalyticsData>('execution', setExecAnalytics);

    fetchRuntime(); fetchTrades(); fetchStrategy();
    fetchCooldown(); fetchRisk(); fetchRiskConfig(); fetchMarket();
    fetchControl(); fetchTelegram(); fetchSetup(); fetchMt5(); fetchEnv(); fetchActivity();
    fetchSignalQuality(); fetchStability(); fetchAnalytics(); fetchBacktest();
    fetchAdaptive(); fetchAi();
    fetchForwardTesting(); fetchCalibration(); fetchTradeQuality();
    fetchOvertrading(); fetchOptimization(); fetchExecAnalytics();
    setLastRefreshed(new Date());

    const intervals = [
      setInterval(() => { fetchRuntime(); fetchControl(); setLastRefreshed(new Date()); }, 5000),
      setInterval(() => fetchTrades(), 10000),
      setInterval(() => fetchStrategy(), 15000),
      setInterval(() => fetchCooldown(), 10000),
      setInterval(() => fetchRisk(), 10000),
      setInterval(() => fetchRiskConfig(), 30000),
      setInterval(() => fetchMarket(), 65000),
      setInterval(() => fetchTelegram(), 15000),
      setInterval(() => fetchSetup(), 30000),
      setInterval(() => fetchMt5(), 60000),
      setInterval(() => fetchEnv(), 60000),
      setInterval(() => fetchActivity(), 8000),
      setInterval(() => fetchSignalQuality(), 15000),
      setInterval(() => fetchStability(), 10000),
      setInterval(() => fetchAnalytics(), 30000),
      setInterval(() => fetchAdaptive(), 15000),
      setInterval(() => fetchAi(), 15000),
      setInterval(() => fetchBacktest(), 8000),
      setInterval(() => fetchForwardTesting(), 60000),
      setInterval(() => fetchCalibration(),    90000),
      setInterval(() => fetchTradeQuality(),   60000),
      setInterval(() => fetchOvertrading(),    60000),
      setInterval(() => fetchOptimization(),   90000),
      setInterval(() => fetchExecAnalytics(),  60000),
    ];

    return () => {
      // Mark unmounted FIRST so any in-flight fetches don't update state
      isMounted.current = false;
      // Cancel all polling intervals
      intervals.forEach(clearInterval);
      // Cancel all pending action timeouts (startBot, runBacktest, etc.)
      pendingTimers.current.forEach(clearTimeout);
      pendingTimers.current = [];
    };
  }, [fetchData]);

  // ── Action handlers ─────────────────────────────────────────────────────────
  // All use scheduleTimeout instead of bare setTimeout so:
  //   1. Callbacks are guarded by isMounted.current
  //   2. Timer IDs are tracked for cleanup on unmount

  const sendControl = useCallback(
    async (command: "running" | "paused" | "stop" | "emergency_stop"): Promise<ControlResult> => {
      try {
        const res = await fetch('/api/bot/control', {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify({ command }),
        });
        const data = await res.json() as ControlResult;
        await Promise.all([
          fetchData<ControlData>('bot/control', setControlData),
          fetchData<RuntimeData>('runtime', setRuntime),
        ]);
        scheduleTimeout(refreshActivity, 400);
        return data;
      } catch (err) {
        return { success: false, error: String(err) };
      }
    },
    [fetchData, refreshActivity, scheduleTimeout]
  );

  const startBot = useCallback(async (): Promise<ControlResult> => {
    try {
      const res = await fetch('/api/bot/start', { method: 'POST' });
      const data = await res.json() as ControlResult;
      scheduleTimeout(async () => {
        await Promise.all([
          fetchData<RuntimeData>('runtime', setRuntime),
          fetchData<ControlData>('bot/control', setControlData),
        ]);
        refreshActivity();
      }, 2000);
      return data;
    } catch (err) {
      return { success: false, error: String(err) };
    }
  }, [fetchData, refreshActivity, scheduleTimeout]);

  const testTelegram = useCallback(async (): Promise<ControlResult> => {
    try {
      const res = await fetch('/api/telegram/test', { method: 'POST' });
      const data = await res.json() as ControlResult;
      scheduleTimeout(() => {
        fetchData<TelegramStatus>('telegram/status', setTelegram);
        refreshActivity();
      }, 1500);
      return data;
    } catch (err) {
      return { success: false, error: String(err) };
    }
  }, [fetchData, refreshActivity, scheduleTimeout]);

  const saveSetup = useCallback(async (payload: SetupSavePayload): Promise<ControlResult> => {
    try {
      const res = await fetch('/api/setup/save', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(payload),
      });
      const data = await res.json() as ControlResult;
      scheduleTimeout(() => {
        fetchData<SetupStatus>('setup/status', setSetup);
        refreshActivity();
      }, 500);
      return data;
    } catch (err) {
      return { success: false, error: String(err) };
    }
  }, [fetchData, refreshActivity, scheduleTimeout]);

  const validateSetup = useCallback(async (): Promise<ControlResult & { telegram_ok?: boolean }> => {
    try {
      const res = await fetch('/api/setup/validate', { method: 'POST' });
      const data = await res.json() as ControlResult & { telegram_ok?: boolean };
      scheduleTimeout(() => {
        fetchData<SetupStatus>('setup/status', setSetup);
        fetchData<TelegramStatus>('telegram/status', setTelegram);
      }, 1000);
      return data;
    } catch (err) {
      return { success: false, error: String(err) };
    }
  }, [fetchData, scheduleTimeout]);

  const checkMt5 = useCallback(async (): Promise<{ success: boolean; result?: Mt5Status; error?: string }> => {
    try {
      const res  = await fetch('/api/mt5/check', { method: 'POST' });
      const data = await res.json() as { success: boolean; result?: Mt5Status; error?: string };
      if (data.result && isMounted.current) setMt5Status(data.result);
      return data;
    } catch (err) {
      return { success: false, error: String(err) };
    }
  }, []);

  const updateRiskConfig = useCallback(
    async (cfg: Partial<RiskConfig>): Promise<{ success: boolean; error?: string }> => {
      try {
        const res = await fetch('/api/risk/config', {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify(cfg),
        });
        const data = await res.json() as { success: boolean; config?: RiskConfig; error?: string };
        if (data.success && data.config && isMounted.current) setRiskConfig(data.config);
        return { success: data.success, error: data.error };
      } catch (err) {
        return { success: false, error: String(err) };
      }
    },
    []
  );

  const clearSafeMode = useCallback(async (): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/stability/safe-mode/clear', { method: 'POST' });
      const data = await res.json() as { success: boolean; error?: string };
      if (data.success) {
        await fetchData<StabilityData>('stability', setStability);
      }
      return data;
    } catch (err) {
      return { success: false, error: String(err) };
    }
  }, [fetchData]);

  const runBacktest = useCallback(async (params: Record<string, unknown>): Promise<void> => {
    try {
      // Optimistically mark as running — spread only safe base fields to avoid shape corruption
      if (isMounted.current) {
        setBacktest(prev => ({
          status: "running",
          // Preserve params from previous run if available
          params: prev?.params,
        }));
      }
      await fetch('/api/analytics/backtest', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(params),
      });
      // Poll at increasing intervals — all guarded by scheduleTimeout
      scheduleTimeout(() => fetchData<BacktestStatus>('analytics/backtest', setBacktest), 5000);
      scheduleTimeout(() => fetchData<BacktestStatus>('analytics/backtest', setBacktest), 15000);
      scheduleTimeout(() => fetchData<BacktestStatus>('analytics/backtest', setBacktest), 30000);
      scheduleTimeout(() => fetchData<BacktestStatus>('analytics/backtest', setBacktest), 60000);
      scheduleTimeout(() => fetchData<BacktestStatus>('analytics/backtest', setBacktest), 90000);
    } catch (err) {
      if (isMounted.current) setBacktest({ status: "error", error: String(err) });
    }
  }, [fetchData, scheduleTimeout]);

  const runCalibration = useCallback(async (): Promise<void> => {
    try {
      await fetch('/api/calibration/run', { method: 'POST' });
      scheduleTimeout(() => fetchData<CalibrationData>('calibration', setCalibration), 5000);
      scheduleTimeout(() => fetchData<CalibrationData>('calibration', setCalibration), 15000);
    } catch { /* non-fatal */ }
  }, [fetchData, scheduleTimeout]);

  const runOptimization = useCallback(async (): Promise<void> => {
    try {
      await fetch('/api/optimization/run', { method: 'POST' });
      scheduleTimeout(() => fetchData<AdaptiveOptimizationData>('optimization', setOptimization), 5000);
      scheduleTimeout(() => fetchData<AdaptiveOptimizationData>('optimization', setOptimization), 15000);
    } catch { /* non-fatal */ }
  }, [fetchData, scheduleTimeout]);

  const refreshForwardTesting = useCallback(async (): Promise<void> => {
    try {
      const res = await fetch('/api/forward-testing/refresh', { method: 'POST' });
      const data = await res.json() as { success: boolean; data?: ForwardTestingData };
      if (data.success && data.data && isMounted.current) setForwardTesting(data.data);
    } catch { /* non-fatal */ }
  }, []);

  return {
    runtime, trades, strategyResp, cooldown, risk, riskConfig, market,
    controlData, telegram, setup, mt5Status, envHealth, activityLog, signalQuality,
    stability, analytics, backtest, adaptive, aiState,
    forwardTesting, calibration, tradeQuality, overtrading, optimization, execAnalytics,
    lastRefreshed, isOffline,
    sendControl, startBot, testTelegram, saveSetup, validateSetup, checkMt5,
    updateRiskConfig, clearSafeMode, runBacktest,
    runCalibration, runOptimization, refreshForwardTesting,
  };
}
