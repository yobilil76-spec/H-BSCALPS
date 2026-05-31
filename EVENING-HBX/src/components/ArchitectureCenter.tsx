import { useState } from 'react';
import { Database, FileCode, Server, Terminal, Copy, Check, File } from 'lucide-react';

export default function ArchitectureCenter() {
  const [activeTab, setActiveTab] = useState<'sql' | 'fastapi' | 'docker' | 'k8s'>('sql');
  const [copied, setCopied] = useState(false);

  const sqlSchema = `-- ==========================================
-- HBX SCALPER X MASTER POSTGRESQL SCHEMA
-- PRODUCTION ARCHITECTURE • ENTERPRISE GRADE
-- ==========================================

CREATE TYPE subscription_tier AS ENUM ('INACTIVE', 'PENDING', 'ACTIVE');
CREATE TYPE trade_direction AS ENUM ('BUY', 'SELL');
CREATE TYPE trade_status AS ENUM ('WIN', 'LOSS');

-- 1. System Users Registry
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    country VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    is_verified BOOLEAN DEFAULT FALSE,
    two_factor_enabled BOOLEAN DEFAULT FALSE,
    subscription_status subscription_tier DEFAULT 'PENDING',
    role VARCHAR(30) DEFAULT 'USER',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Broker Accounts Gateway credentials (AES-256 Storage)
CREATE TABLE broker_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    broker_name VARCHAR(60) NOT NULL,
    account_no VARCHAR(100) NOT NULL,
    encrypted_password TEXT NOT NULL,
    server_address VARCHAR(150) NOT NULL,
    account_type VARCHAR(40) CHECK (account_type IN ('LIVE', 'DEMO', 'PROP_FIRM')),
    balance NUMERIC(15, 4) DEFAULT 0.0000,
    equity NUMERIC(15, 4) DEFAULT 0.0000,
    currency VARCHAR(10) DEFAULT 'USD',
    connected_status BOOLEAN DEFAULT TRUE,
    last_pulsed TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Quant Strategy configurations
CREATE TABLE bot_configs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    broker_account_id UUID REFERENCES broker_accounts(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    symbol VARCHAR(30) NOT NULL,
    active BOOLEAN DEFAULT FALSE,
    ema_fast INT DEFAULT 20,
    ema_medium INT DEFAULT 50,
    ema_slow INT DEFAULT 200,
    rsi_filter_enabled BOOLEAN DEFAULT TRUE,
    rsi_overbought INT DEFAULT 70,
    rsi_oversold INT DEFAULT 30,
    atr_filter_enabled BOOLEAN DEFAULT TRUE,
    spread_limit NUMERIC(6, 2) DEFAULT 2.00,
    economic_news_filter_enabled BOOLEAN DEFAULT TRUE,
    session_filters VARCHAR(60)[] DEFAULT ARRAY['London', 'NewYork'],
    consecutive_loss_stop INT DEFAULT 3,
    daily_drawdown_limit NUMERIC(5, 2) DEFAULT 5.00,
    daily_profit_target NUMERIC(5, 2) DEFAULT 10.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Trades History ledger
CREATE TABLE trade_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    bot_id UUID REFERENCES bot_configs(id) ON DELETE CASCADE,
    symbol VARCHAR(30) NOT NULL,
    direction trade_direction NOT NULL,
    volume NUMERIC(6, 2) NOT NULL,
    entry_price NUMERIC(12, 5) NOT NULL,
    close_price NUMERIC(12, 5) NOT NULL,
    stop_loss NUMERIC(12, 5),
    take_profit NUMERIC(12, 5),
    pnl NUMERIC(12, 4) NOT NULL,
    time_open TIMESTAMP WITH TIME ZONE NOT NULL,
    time_close TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    status trade_status NOT NULL
);
`;

  const fastapiCode = `# ==========================================
# FASTAPI QUANT TRADING ALGORITHMIC MODULE
# EMA CROSSOVER STRATEGY WITH RSI & SPREAD FILTERS
# ==========================================

from fastapi import FastAPI, Depends, HTTPException, BackgroundTasks
from pydantic import BaseModel
import pandas as pd
import numpy as np

app = FastAPI(title="HBX Scalper Execution Engine", version="2.0")

class MarketTick(BaseModel):
    symbol: str
    prices: list[float]  # Last 200 close prices
    rsi_period: int = 14
    spread: float
    spread_limit: float

def compute_ema(prices: list[float], period: int) -> float:
    series = pd.Series(prices)
    ema = series.ewm(span=period, adjust=False).mean()
    return float(ema.iloc[-1])

def compute_rsi(prices: list[float], period: int = 14) -> float:
    series = pd.Series(prices)
    delta = series.diff()
    gain = (delta.where(delta > 0, 0)).rolling(window=period).mean()
    loss = (-delta.where(delta < 0, 0)).rolling(window=period).mean()
    rs = gain / loss
    rsi = 100 - (100 / (1 + rs))
    return float(rsi.iloc[-1])

@app.post("/api/v1/evaluate-crossover")
async def evaluate_strategy_signal(tick: MarketTick):
    if len(tick.prices) < 200:
        raise HTTPException(status_code=400, detail="Insufficient price buffer to evaluate 200 EMA")

    # 1. Spread Check
    if tick.spread > tick.spread_limit:
        return {"action": "HOLD", "reason": "Spread limit threshold exceeded"}

    # 2. Extract price array
    closes = tick.prices
    
    # 3. Compute indicators
    ema20_now = compute_ema(closes, 20)
    ema50_now = compute_ema(closes, 50)
    ema200_now = compute_ema(closes, 200)
    rsi_now = compute_rsi(closes, tick.rsi_period)

    # Previous EMAs to calculate crossover angle
    prev_closes = closes[:-1]
    ema20_prev = compute_ema(prev_closes, 20)
    ema50_prev = compute_ema(prev_closes, 50)

    # Evaluate conditions
    bullish_cross = (ema20_prev <= ema50_prev) and (ema20_now > ema50_now)
    bearish_cross = (ema20_prev >= ema50_prev) and (ema20_now < ema50_now)
    
    current_price = closes[-1]

    # BUY COND: 20 EMA crosses above 50, Price is above 200 EMA, RSI is in oversold/moderate zone
    if bullish_cross and (current_price > ema200_now) and (30 <= rsi_now <= 65):
        return {
            "action": "BUY",
            "reason": "EMA fast crossover above EMA medium; value triggers above EMA 200 trendline",
            "indicators": {"ema20": ema20_now, "ema50": ema50_now, "ema200": ema200_now, "rsi": rsi_now}
        }

    # SELL COND: 20 EMA crosses below 50, Price is below 200 EMA, RSI is in overbought/moderate zone
    if bearish_cross and (current_price < ema200_now) and (35 <= rsi_now <= 70):
        return {
            "action": "SELL",
            "reason": "EMA fast crossover below EMA medium; value triggers below EMA 200 trendline",
            "indicators": {"ema20": ema20_now, "ema50": ema50_now, "ema200": ema200_now, "rsi": rsi_now}
        }

    return {
        "action": "HOLD",
        "reason": "Strategy crossover bounds evaluated as rangebound",
        "indicators": {"ema20": ema20_now, "ema50": ema50_now, "ema200": ema200_now, "rsi": rsi_now}
    }
`;

  const dockerCode = `# ==========================================
# HBX SCALPER X MULTI-NODE CONTAINER ORCHESTRATION
# DOCKER-COMPOSE DEPLOYMENT SYSTEM
# ==========================================

version: '3.8'

services:
  # 1. PostgreSQL Persistent database
  db:
    image: postgres:15-alpine
    container_name: hbx_postgres
    restart: always
    environment:
      POSTGRES_DB: hbx_scalper_x
      POSTGRES_USER: hbx_quant_root
      POSTGRES_PASSWORD: SecretVaultPassword2026
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U hbx_quant_root -d hbx_scalper_x"]
      interval: 10s
      timeout: 5s
      retries: 5

  # 2. Redis Cache memory store
  redis:
    image: redis:7-alpine
    container_name: hbx_redis
    restart: always
    ports:
      - "6379:6379"
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 3s
      retries: 5

  # 3. FastAPI Python gateway server
  api:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: hbx_fastapi
    restart: always
    command: uvicorn main:app --host 0.0.0.0 --port 8000
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://hbx_quant_root:SecretVaultPassword2026@db:5432/hbx_scalper_x
      - REDIS_URL=redis://redis:6379/0
      - METAAPI_CREDENTIALS_SECRET=AES256SecretValue
    depends_on:
      - db
      - redis

  # 4. Celery worker for 24/7 background MT5 calculations
  celery_engine:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: hbx_celery_executor
    restart: always
    command: celery -A tasks worker --loglevel=info -B
    environment:
      - DATABASE_URL=postgresql://hbx_quant_root:SecretVaultPassword2026@db:5432/hbx_scalper_x
      - REDIS_URL=redis://redis:6379/0
    depends_on:
      - redis
      - db

volumes:
  pgdata:
`;

  const k8sCode = `# ==========================================
# KUBERNETES MICROSERVICE CLUSTER ARCHITECTURE
# SCALING SCALPER EXECUTORS DYNAMICALLY
# ==========================================

apiVersion: apps/v1
kind: Deployment
metadata:
  name: hbx-fastapi-service
  namespace: hbx-quant-terminal
  labels:
    app: hbx-fastapi
spec:
  replicas: 3
  selector:
    matchLabels:
      app: hbx-fastapi
  template:
    metadata:
      labels:
        app: hbx-fastapi
    spec:
      containers:
      - name: fastapi-container
        image: gcr.io/hbx-scalper-project/fastapi-trading-core:latest
        imagePullPolicy: Always
        ports:
        - containerPort: 8000
        envFrom:
        - configMapRef:
            name: hbx-global-configs
        resources:
          limits:
            cpu: "1.5"
            memory: "2Gi"
          requests:
            cpu: "500m"
            memory: "1Gi"
        readinessProbe:
          httpGet:
            path: /health
            port: 8000
          initialDelaySeconds: 15
          periodSeconds: 10
        livenessProbe:
          httpGet:
            path: /health
            port: 8000
          initialDelaySeconds: 20
          periodSeconds: 15
---
apiVersion: v1
kind: Service
metadata:
  name: hbx-apis-loadbalancer
  namespace: hbx-quant-terminal
spec:
  type: LoadBalancer
  ports:
  - port: 80
    targetPort: 8000
    protocol: TCP
  selector:
    app: hbx-fastapi
`;

  const currentSnippet = 
    activeTab === 'sql' ? sqlSchema : 
    activeTab === 'fastapi' ? fastapiCode : 
    activeTab === 'docker' ? dockerCode : k8sCode;

  const handleCopy = () => {
    navigator.clipboard.writeText(currentSnippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6" id="architecture_center_container">
      
      {/* Tab Header Banner */}
      <div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Database className="w-5 text-[#D4AF37]" /> Enterprise Core Architecture
        </h2>
        <p className="text-xs text-gray-400">View ready-deployable cloud config file templates for your dev operations.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 font-sans">
        
        {/* Left Side Navigation List */}
        <div className="w-full lg:w-64 bg-[#111827] border border-gray-800 p-4.5 rounded-2xl h-fit shrink-0 space-y-2">
          <span className="text-[10px] font-mono uppercase tracking-widest text-gray-500 block mb-2 px-1">Infrastructure Modules</span>
          
          <button
            onClick={() => { setActiveTab('sql'); setCopied(false); }}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-semibold rounded-lg text-left transition-all border ${
              activeTab === 'sql' 
                ? 'bg-[#D4AF37]/10 text-white border-[#D4AF37]/35' 
                : 'text-gray-400 hover:text-white border-transparent hover:bg-gray-950/25'
            }`}
          >
            <Database className="w-4 h-4 text-blue-400" />
            PostgreSQL Schema
          </button>

          <button
            onClick={() => { setActiveTab('fastapi'); setCopied(false); }}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-semibold rounded-lg text-left transition-all border ${
              activeTab === 'fastapi' 
                ? 'bg-[#D4AF37]/10 text-white border-[#D4AF37]/35' 
                : 'text-gray-400 hover:text-white border-transparent hover:bg-gray-950/25'
            }`}
          >
            <FileCode className="w-4 h-4 text-yellow-400" />
            FastAPI Quant Core
          </button>

          <button
            onClick={() => { setActiveTab('docker'); setCopied(false); }}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-semibold rounded-lg text-left transition-all border ${
              activeTab === 'docker' 
                ? 'bg-[#D4AF37]/10 text-white border-[#D4AF37]/35' 
                : 'text-gray-400 hover:text-white border-transparent hover:bg-gray-950/25'
            }`}
          >
            <Server className="w-4 h-4 text-[#00B074]" />
            Docker Compose
          </button>

          <button
            onClick={() => { setActiveTab('k8s'); setCopied(false); }}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-semibold rounded-lg text-left transition-all border ${
              activeTab === 'k8s' 
                ? 'bg-[#D4AF37]/10 text-white border-[#D4AF37]/35' 
                : 'text-gray-400 hover:text-white border-transparent hover:bg-gray-950/25'
            }`}
          >
            <Terminal className="w-4 h-4 text-cyan-400" />
            Kubernetes Deploy
          </button>
        </div>

        {/* Right Side Code Editor Viewport */}
        <div className="flex-1 bg-gray-950/65 border border-gray-900 rounded-2xl flex flex-col overflow-hidden relative shadow-2xl">
          
          {/* Editor Header Panel bar */}
          <div className="bg-[#111827]/90 border-b border-gray-900 px-5 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <File className="w-4 h-4 text-[#D4AF37]" />
              <span className="text-xs font-mono text-gray-300">
                {activeTab === 'sql' && 'init_schemas.sql'}
                {activeTab === 'fastapi' && 'quant_strategy.py'}
                {activeTab === 'docker' && 'docker-compose.yml'}
                {activeTab === 'k8s' && 'k8s_cluster.yaml'}
              </span>
            </div>

            <button
               onClick={handleCopy}
               className="p-1.5 rounded-lg border border-gray-800 bg-gray-900/60 hover:text-[#D4AF37] hover:border-[#D4AF37]/40 text-gray-400 text-xs flex items-center gap-1 cursor-pointer transition-all"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#00B074]" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy Code'}
            </button>
          </div>

          {/* Syntax Highlighter Viewport */}
          <div className="p-5 overflow-auto text-xs font-mono text-gray-300 max-h-[480px] bg-[#0B0E14] leading-relaxed">
            <pre className="whitespace-pre">{currentSnippet}</pre>
          </div>
        </div>

      </div>
    </div>
  );
}
