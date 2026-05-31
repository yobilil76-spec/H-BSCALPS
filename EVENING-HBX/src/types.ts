export type MarketSymbol = 'XAUUSD' | 'EURUSD' | 'GBPUSD' | 'BTCUSD' | 'VOLATILITY75';

export interface User {
  id: string;
  fullName: string;
  email: string;
  country: string;
  isVerified: boolean;
  twoFactorEnabled: boolean;
  subscriptionStatus: 'ACTIVE' | 'PENDING' | 'INACTIVE';
  role: 'USER' | 'ADMIN';
}

export type BrokerType = string;

export interface BrokerAccount {
  id: string;
  ownerId?: string;
  brokerName: BrokerType;
  accountNo: string;
  accountType: 'LIVE' | 'DEMO' | 'PROP_FIRM';
  server: string;
  status: 'CONNECTED' | 'DISCONNECTED' | 'DISCONNECTED_ERROR';
  balance: number;
  equity: number;
  margin: number;
  freeMargin: number;
  floatingPl: number;
  currency: string;
}

export interface BotConfig {
  id: string;
  ownerId?: string;
  name: string;
  brokerAccountId: string;
  symbol: MarketSymbol;
  active: boolean;
  // Strategy Params
  emaFast: number; // default 20
  emaMedium: number; // default 50
  emaSlow: number; // default 200
  rsiFilter: boolean;
  rsiPeriod: number;
  rsiOverbought: number;
  rsiOversold: number;
  atrFilter: boolean;
  spreadLimit: number; // in pips/points
  economicNewsFilter: boolean;
  sessionFilter: string[]; // ['London', 'NewYork', 'Tokyo']
  consecutiveLossStop: number; // count
  dailyDrawdownLimit: number; // %
  dailyProfitTarget: number; // %
  // Stats
  totalTrades: number;
  winRate: number; // 0 to 100
  profitDaysCount: number;
}

export interface TradePosition {
  id: string;
  ownerId?: string;
  botId: string;
  botName: string;
  brokerAccountId: string;
  symbol: MarketSymbol;
  direction: 'BUY' | 'SELL';
  volume: number; // lots
  entryPrice: number;
  currentPrice: number;
  sl: number | null;
  tp: number | null;
  pnl: number;
  timeOpen: string;
}

export interface ClosedTrade {
  id: string;
  ownerId?: string;
  botId: string;
  botName: string;
  symbol: MarketSymbol;
  direction: 'BUY' | 'SELL';
  volume: number;
  entryPrice: number;
  closePrice: number;
  pnl: number;
  timeOpen: string;
  timeClose: string;
  status: 'WIN' | 'LOSS';
}

export interface ServerMetrics {
  cpuUsage: number;
  memoryUsage: number;
  latencyMs: number;
  celeryWorkersOnline: number;
  redisQueueDepth: number;
  dbStatus: 'HEALTHY' | 'DEGRADED';
  mt5GatewayStatus: 'ONLINE' | 'OFFLINE';
}

export interface NewsEvent {
  id: string;
  title: string;
  impact: 'HIGH' | 'MEDIUM' | 'LOW';
  currency: 'USD' | 'EUR' | 'GBP' | 'ALL';
  time: string;
}
