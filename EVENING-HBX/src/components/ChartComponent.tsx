import React, { useState, useEffect, useRef } from 'react';
import { MarketSymbol } from '../types';
import { RefreshCw, TrendingUp, Cpu, Info, ZoomIn, ZoomOut } from 'lucide-react';

interface ChartComponentProps {
  selectedSymbol: MarketSymbol;
  setSelectedSymbol: (symbol: MarketSymbol) => void;
  activePositions: any[];
}

interface Candle {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  ema20?: number;
  ema50?: number;
  ema200?: number;
  rsi?: number;
}

export default function ChartComponent({ selectedSymbol, setSelectedSymbol, activePositions }: ChartComponentProps) {
  const [candles, setCandles] = useState<Candle[]>([]);
  const [spread, setSpread] = useState(1.2);
  const [loading, setLoading] = useState(true);
  const [hoveredCandle, setHoveredCandle] = useState<Candle | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 600, height: 350 });

  // Zoom & Pan interactive states
  const [zoom, setZoom] = useState<number>(1);
  const [panOffset, setPanOffset] = useState<number>(0);
  const [isDragging, setIsDragging] = useState(false);

  const dragStartRef = useRef<{ x: number; panOffset: number } | null>(null);
  const touchStartRef = useRef<{
    touches: { id: number; x: number; y: number }[];
    panOffset: number;
    zoom: number;
    distance?: number;
  } | null>(null);

  // Synchronization refs for smooth non-passive wheel events
  const zoomRef = useRef(zoom);
  const panOffsetRef = useRef(panOffset);
  const candlesLengthRef = useRef(candles.length);

  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);

  useEffect(() => {
    panOffsetRef.current = panOffset;
  }, [panOffset]);

  useEffect(() => {
    candlesLengthRef.current = candles.length;
  }, [candles]);

  // Clean transition when active market product switches
  useEffect(() => {
    setZoom(1);
    setPanOffset(0);
  }, [selectedSymbol]);

  // 1. ResizeObserver wrapper for fluid Canvas/Stage responsive sizing
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (let entry of entries) {
        setDimensions({
          width: Math.max(300, entry.contentRect.width),
          height: 350
        });
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const fetchChartData = async () => {
    try {
      const res = await fetch(`/api/market-chart/${selectedSymbol}`);
      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const data = await res.json();
        setCandles(data.candles || []);
        setSpread(data.spread || 1.2);
      } else {
        console.warn('Market chart feed temporarily unavailable (non-JSON response, might be iframe cookie check).');
      }
    } catch (err) {
      console.warn('Failed to update chart details', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchChartData();
    // Poll updates every 2s for live candle ticks
    const interval = setInterval(fetchChartData, 2000);
    return () => clearInterval(interval);
  }, [selectedSymbol]);

  // Chart coordinates math
  const paddingRight = 60;
  const paddingLeft = 10;
  const paddingTop = 20;
  const paddingBottom = 15;
  const chartWidth = dimensions.width - paddingRight - paddingLeft;
  const mainChartHeight = 240; // Main candles height
  const rsiChartHeight = 65;  // RSI sub chart height
  const rsiPaddingTop = mainChartHeight + paddingTop + 20; // coordinate where RSI chart starts

  // Native non-passive scroll wheel listener for smooth zoom tracking centered around cursor
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleWheelNative = (e: WheelEvent) => {
      if (candlesLengthRef.current === 0) return;
      e.preventDefault();

      const zoomFactor = 1.12;
      let newZoom = zoomRef.current;

      if (e.deltaY < 0) {
        newZoom = Math.min(15, zoomRef.current * zoomFactor);
      } else {
        newZoom = Math.max(1, zoomRef.current / zoomFactor);
      }

      const rect = container.getBoundingClientRect();
      const mouseX = e.clientX - rect.left - paddingLeft;
      
      if (mouseX >= 0 && mouseX <= chartWidth) {
        const mouseRatio = mouseX / chartWidth;
        const currentVisibleCount = Math.max(6, Math.min(candlesLengthRef.current, Math.round(candlesLengthRef.current / zoomRef.current)));
        const newVisibleCount = Math.max(6, Math.min(candlesLengthRef.current, Math.round(candlesLengthRef.current / newZoom)));
        const countDiff = currentVisibleCount - newVisibleCount;
        const newPanOffset = panOffsetRef.current + (countDiff * (1 - mouseRatio));
        
        setZoom(newZoom);
        setPanOffset(newPanOffset);
      } else {
        setZoom(newZoom);
      }
    };

    container.addEventListener('wheel', handleWheelNative, { passive: false });
    return () => {
      container.removeEventListener('wheel', handleWheelNative);
    };
  }, [chartWidth]);

  // Guard loading or empty candles screen AFTER all hook declarations
  if (loading || candles.length === 0) {
    return (
      <div className="bg-[#111827] border border-gray-800/80 rounded-xl h-[400px] flex flex-col items-center justify-center font-mono text-xs text-amber-500">
        <RefreshCw className="w-6 h-6 animate-spin mb-2" />
        LOADING CHANNELS FEED...
      </div>
    );
  }

  // 1. Zoom & Pan calculations to slice candles array
  const visibleCount = Math.max(6, Math.min(candles.length, Math.round(candles.length / zoom)));
  const maxPan = Math.max(0, candles.length - visibleCount);
  const clampedPanOffset = Math.max(0, Math.min(maxPan, Math.round(panOffset)));
  const startIndex = maxPan - clampedPanOffset;
  const visibleCandles = candles.slice(startIndex, startIndex + visibleCount);

  // Mouse and Touch Drag / Pinch Interaction Handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return; // Only trigger on primary click
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      panOffset: panOffset
    };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !dragStartRef.current) return;
    
    const deltaX = e.clientX - dragStartRef.current.x;
    const candleWidth = chartWidth / visibleCount;
    const candlesMoved = deltaX / candleWidth;
    
    setPanOffset(dragStartRef.current.panOffset + candlesMoved);
  };

  const handleMouseUpOrLeave = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      dragStartRef.current = {
        x: e.touches[0].clientX,
        panOffset: panOffset
      };
    } else if (e.touches.length === 2) {
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.sqrt(Math.pow(t1.clientX - t2.clientX, 2) + Math.pow(t1.clientY - t2.clientY, 2));
      
      touchStartRef.current = {
        touches: [
          { id: t1.identifier, x: t1.clientX, y: t1.clientY },
          { id: t2.identifier, x: t2.clientX, y: t2.clientY }
        ],
        panOffset: panOffset,
        zoom: zoom,
        distance: dist
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 1 && dragStartRef.current) {
      const deltaX = e.touches[0].clientX - dragStartRef.current.x;
      const candleWidth = chartWidth / visibleCount;
      const candlesMoved = deltaX / candleWidth;
      
      setPanOffset(dragStartRef.current.panOffset + candlesMoved);
    } else if (e.touches.length === 2 && touchStartRef.current && touchStartRef.current.distance) {
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const newDist = Math.sqrt(Math.pow(t1.clientX - t2.clientX, 2) + Math.pow(t1.clientY - t2.clientY, 2));
      
      const ratio = newDist / touchStartRef.current.distance;
      let newZoom = Math.max(1, Math.min(15, touchStartRef.current.zoom * ratio));
      
      const touchCenterX = (t1.clientX + t2.clientX) / 2;
      const rect = e.currentTarget.getBoundingClientRect();
      const centerXRelative = touchCenterX - rect.left - paddingLeft;
      
      if (centerXRelative >= 0 && centerXRelative <= chartWidth) {
        const centerRatio = centerXRelative / chartWidth;
        const currentVisibleCount = Math.max(6, Math.min(candles.length, Math.round(candles.length / zoom)));
        const newVisibleCount = Math.max(6, Math.min(candles.length, Math.round(candles.length / newZoom)));
        const countDiff = currentVisibleCount - newVisibleCount;
        const newPanOffset = touchStartRef.current.panOffset + (countDiff * (1 - centerRatio));
        
        setZoom(newZoom);
        setPanOffset(newPanOffset);
      } else {
        setZoom(newZoom);
      }
    }
  };

  const handleTouchEnd = () => {
    dragStartRef.current = null;
    touchStartRef.current = null;
  };

  // Find min and max values of visible slice to bound coordinates correctly
  const closes = visibleCandles.map(c => c.close);
  const highs = visibleCandles.map(c => c.high);
  const lows = visibleCandles.map(c => c.low);
  const emas = visibleCandles.map(c => [c.ema20, c.ema50, c.ema200]).flat().filter((v): v is number => v !== undefined);

  let maxPrice = highs.length > 0 ? Math.max(...highs, ...emas) : 100;
  let minPrice = lows.length > 0 ? Math.min(...lows, ...emas) : 0;
  
  // Add 4% padding to top and bottom of main candlestick rendering
  const pad = (maxPrice - minPrice) * 0.04 || 1.0;
  maxPrice += pad;
  minPrice -= pad;
  const priceRange = maxPrice - minPrice;

  const getX = (index: number) => {
    if (visibleCandles.length <= 1) return paddingLeft;
    return paddingLeft + (index / (visibleCandles.length - 1)) * chartWidth;
  };

  const getY = (price: number) => {
    return paddingTop + (1 - (price - minPrice) / priceRange) * mainChartHeight;
  };

  const getRsiY = (rsi: number) => {
    // RSI bounds are 0 to 100
    return rsiPaddingTop + (1 - rsi / 100) * rsiChartHeight;
  };

  // Build Polyline trails for EMAs based on the visible candles
  const buildEmaPath = (key: 'ema20' | 'ema50' | 'ema200') => {
    return visibleCandles
      .map((c, idx) => {
        const val = c[key];
        if (val === undefined) return '';
        return `${getX(idx)},${getY(val)}`;
      })
      .filter(p => p !== '')
      .join(' ');
  };

  const rsiPath = visibleCandles
    .map((c, idx) => {
      const val = c.rsi;
      if (val === undefined) return '';
      return `${getX(idx)},${getRsiY(val)}`;
    })
    .filter(p => p !== '')
    .join(' ');

  const currentCandle = candles[candles.length - 1];

  // Market buttons list
  const markets: { sym: MarketSymbol; label: string }[] = [
    { sym: 'XAUUSD', label: 'Gold (XAU/USD)' },
    { sym: 'EURUSD', label: 'EUR/USD' },
    { sym: 'GBPUSD', label: 'GBP/USD' },
    { sym: 'BTCUSD', label: 'Bitcoin (BTC/USD)' },
    { sym: 'VOLATILITY75', label: 'Deriv Volatility 75' }
  ];

  return (
    <div className="bg-[#111827] border border-gray-800/80 rounded-2xl p-5 shadow-xl flex flex-col font-sans relative" id="tradingview_chart_wrapper">
      
      {/* Target Selector Action buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4.5 border-b border-gray-800/80 pb-4">
        <div className="flex flex-wrap items-center gap-1.5" id="market_switch_triggers">
          {markets.map((m) => (
            <button
              key={m.sym}
              onClick={() => setSelectedSymbol(m.sym)}
              className={`px-3 py-1.5 text-xs font-mono rounded border transition-all cursor-pointer ${
                selectedSymbol === m.sym
                  ? 'bg-amber-500/10 text-white border-amber-500/60 font-medium'
                  : 'bg-[#0B0E14] text-gray-400 border-gray-800/60 hover:text-white hover:border-gray-700'
              }`}
            >
              {m.sym}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4 text-xs font-mono ml-auto">
          <div className="flex items-center gap-1.5 text-gray-400">
            <span>Spread:</span>
            <span className="text-[#D4AF37] font-bold">{spread ? spread.toFixed(1) : '1.2'} pips</span>
          </div>
          <div className="flex items-center gap-1.5 text-gray-400">
            <span className="w-2 h-2 rounded-full bg-[#00B074] animate-pulse"></span>
            <span>Live MT5 Server</span>
          </div>
        </div>
      </div>

      {/* Candlestick Hover Tooltip Summary HUD */}
      <div className="bg-[#0B0E14] border border-gray-800 rounded-lg p-2.5 mb-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-mono text-gray-400">
        <div className="text-white font-bold text-xs mr-2">{selectedSymbol}</div>
        {hoveredCandle ? (
          <>
            <div><span className="text-gray-500 font-sans">Open:</span> <span className="text-white font-bold">{hoveredCandle.open.toFixed(2)}</span></div>
            <div><span className="text-gray-500 font-sans">High:</span> <span className="text-[#00B074] font-bold">{hoveredCandle.high.toFixed(2)}</span></div>
            <div><span className="text-gray-500 font-sans">Low:</span> <span className="text-red-400 font-bold">{hoveredCandle.low.toFixed(2)}</span></div>
            <div><span className="text-gray-500 font-sans">Close:</span> <span className="text-white font-bold">{hoveredCandle.close.toFixed(2)}</span></div>
            {hoveredCandle.rsi && (
              <div><span className="text-gray-500 font-sans">RSI:</span> <span className="text-purple-400 font-bold">{hoveredCandle.rsi.toFixed(1)}</span></div>
            )}
          </>
        ) : (
          <>
            <div><span className="text-gray-500 font-sans">Open:</span> <span className="text-white font-bold">{currentCandle.open.toFixed(2)}</span></div>
            <div><span className="text-gray-500 font-sans">High:</span> <span className="text-[#00B074] font-bold">{currentCandle.high.toFixed(2)}</span></div>
            <div><span className="text-gray-500 font-sans">Low:</span> <span className="text-red-400 font-bold">{currentCandle.low.toFixed(2)}</span></div>
            <div><span className="text-gray-500 font-sans">Close:</span> <span className="text-white font-bold">{currentCandle.close.toFixed(2)}</span></div>
            {currentCandle.rsi && (
              <div><span className="text-gray-500 font-sans">RSI(14):</span> <span className="text-purple-400 font-bold">{currentCandle.rsi.toFixed(1)}</span></div>
            )}
            <div className="text-[10px] text-gray-500 ml-auto flex items-center gap-1">
              <Info className="w-3.5 h-3.5" />
              Hover bars to inspect ticks
            </div>
          </>
        )}
      </div>

      {/* SVG Stage Wrapper */}
      <div 
        className="bg-[#0B0E14] border border-gray-900 rounded-xl relative overflow-hidden group touch-none" 
        ref={containerRef}
      >
        
        {/* Legendary indicator overlays indicators index tags */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-2.5 z-10 text-[10px] uppercase font-mono tracking-wider">
          <span className="px-1.5 py-0.5 rounded bg-[#00B074]/10 border border-[#00B074]/20 text-[#00B074] flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00B074]"></span>
            EMA 20: {currentCandle.ema20?.toFixed(2)}
          </span>
          <span className="px-1.5 py-0.5 rounded bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-yellow-400"></span>
            EMA 50: {currentCandle.ema50?.toFixed(2)}
          </span>
          <span className="px-1.5 py-0.5 rounded bg-red-500/10 border border-red-500/20 text-red-400 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
            EMA 200: {currentCandle.ema200?.toFixed(2)}
          </span>
        </div>

        {/* Dynamic Zoom & Pan Controller Toolbar Overlay */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10 opacity-60 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-200">
          {(zoom !== 1 || clampedPanOffset !== 0) && (
            <button
              onClick={() => {
                setZoom(1);
                setPanOffset(0);
              }}
              className="px-2 py-1 text-[10px] font-mono font-bold bg-amber-500/20 hover:bg-amber-500/30 text-amber-500 hover:text-white rounded border border-amber-500/30 transition-all cursor-pointer flex items-center gap-1"
              title="Reset View Port"
            >
              <RefreshCw className="w-3 h-3" />
              RESET VIEW
            </button>
          )}
          <button
            onClick={() => setZoom(z => Math.min(15, z * 1.25))}
            className="w-6.5 h-6.5 bg-[#0B0E14]/90 hover:bg-gray-800 text-gray-400 hover:text-white border border-gray-800 rounded flex items-center justify-center cursor-pointer transition-all active:scale-95"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => setZoom(z => Math.max(1, z / 1.25))}
            className="w-6.5 h-6.5 bg-[#0B0E14]/90 hover:bg-gray-800 text-gray-400 hover:text-white border border-gray-800 rounded flex items-center justify-center cursor-pointer transition-all active:scale-95"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
        </div>

        {/* Gestures Navigation / Interaction Helper Tip */}
        <div className="absolute bottom-20 left-3 text-[9px] text-gray-600 font-mono pointer-events-none select-none uppercase tracking-wider">
          {isDragging ? 'Dragging chart viewport...' : 'Use wheel / pinch to zoom • drag to pan'}
        </div>

        <svg 
          width={dimensions.width} 
          height={dimensions.height} 
          className={`select-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUpOrLeave}
          onMouseLeave={handleMouseUpOrLeave}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {/* Main Chart Horizontal Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1.0].map((ratio) => {
            const price = minPrice + ratio * priceRange;
            const y = getY(price);
            return (
              <g key={ratio}>
                <line 
                  x1={paddingLeft} 
                  y1={y} 
                  x2={dimensions.width - paddingRight} 
                  y2={y} 
                  stroke="#1a2333" 
                  strokeWidth="1" 
                  strokeDasharray="3,3"
                />
                <text 
                  x={dimensions.width - paddingRight + 5} 
                  y={y + 4} 
                  fill="#4b5563" 
                  fontSize="9" 
                  fontFamily="monospace"
                >
                  {price.toFixed(2)}
                </text>
              </g>
            );
          })}

          {/* Draw Candlesticks */}
          {visibleCandles.map((candle, idx) => {
            const x = getX(idx);
            const openY = getY(candle.open);
            const closeY = getY(candle.close);
            const highY = getY(candle.high);
            const lowY = getY(candle.low);
            
            const isBullish = candle.close >= candle.open;
            const color = isBullish ? '#00B074' : '#ef4444';
            const width = Math.max(3.5, chartWidth / visibleCandles.length - 2.5);

            return (
              <g 
                key={startIndex + idx}
                onMouseEnter={() => setHoveredCandle(candle)}
                onMouseLeave={() => setHoveredCandle(null)}
                className="cursor-crosshair"
              >
                {/* Wick shadow lines */}
                <line 
                  x1={x} 
                  y1={highY} 
                  x2={x} 
                  y2={lowY} 
                  stroke={color} 
                  strokeWidth="1.2" 
                />
                
                {/* Candle body rect */}
                <rect
                  x={x - width / 2}
                  y={Math.min(openY, closeY)}
                  width={width}
                  height={Math.max(1.5, Math.abs(openY - closeY))}
                  fill={isBullish ? 'transparent' : color}
                  stroke={color}
                  strokeWidth={isBullish ? '1.5' : '0'}
                  rx="1"
                />
              </g>
            );
          })}

          {/* Render 20, 50, 200 EMA Overlay Polyline curves */}
          <polyline 
            fill="none" 
            stroke="#00B074" 
            strokeWidth="1.5" 
            points={buildEmaPath('ema20')} 
            className="transition-all duration-300"
          />
          <polyline 
            fill="none" 
            stroke="#fbbf24" 
            strokeWidth="1.5" 
            points={buildEmaPath('ema50')} 
            className="transition-all duration-300"
          />
          <polyline 
            fill="none" 
            stroke="#ef4444" 
            strokeWidth="1.5" 
            points={buildEmaPath('ema200')} 
            className="transition-all duration-300"
          />

          {/* TRADE ENTRY PLACEMENT MARKERS! Draws horizontal dotted lines + BUY/SELL labels */}
          {activePositions.filter(p => p.symbol === selectedSymbol).map((pos) => {
            const y = getY(pos.entryPrice);
            return (
              <g key={pos.id} className="opacity-90">
                <line 
                  x1={paddingLeft} 
                  y1={y} 
                  x2={dimensions.width - paddingRight} 
                  y2={y} 
                  stroke={pos.direction === 'BUY' ? '#00B074' : '#ef4444'} 
                  strokeWidth="1.2" 
                  strokeDasharray="4,4"
                />
                {/* Visual Circle dot marker on the right of the canvas */}
                <circle 
                  cx={dimensions.width - paddingRight - 8} 
                  cy={y} 
                  r="4" 
                  fill={pos.direction === 'BUY' ? '#00B074' : '#ef4444'}
                />
                {/* Horizontal flag badge tag */}
                <rect 
                  x={paddingLeft + 5} 
                  y={y - 18} 
                  width={90} 
                  height={15} 
                  rx="3" 
                  fill={pos.direction === 'BUY' ? 'rgba(0,176,116,0.15)' : 'rgba(239,68,68,0.15)'}
                  stroke={pos.direction === 'BUY' ? '#00B074' : '#ef4444'}
                  strokeWidth="0.8"
                />
                <text 
                  x={paddingLeft + 10} 
                  y={y - 7} 
                  fill={pos.direction === 'BUY' ? '#00B074' : '#ef4444'} 
                  fontSize="8" 
                  fontFamily="monospace" 
                  fontWeight="bold"
                >
                  MT5 {pos.direction} • {pos.volume} lot
                </text>
              </g>
            );
          })}

          {/* ========================================== */}
          {/* RSI INDICATOR SUB-CHART (0 - 100) */}
          {/* ========================================== */}
          {/* Divider boundary between main and sub-chart */}
          <line 
            x1={paddingLeft} 
            y1={rsiPaddingTop - 10} 
            x2={dimensions.width - paddingRight} 
            y2={rsiPaddingTop - 10} 
            stroke="#1a2333" 
            strokeWidth="1" 
          />
          
          {/* RSI horizontal limit bounds (30,70 limits highlighted with soft purple fill) */}
          <rect 
            x={paddingLeft} 
            y={getRsiY(70)} 
            width={chartWidth} 
            height={getRsiY(30) - getRsiY(70)} 
            fill="rgba(168,85,247,0.02)" 
          />
          <line 
            x1={paddingLeft} 
            y1={getRsiY(70)} 
            x2={dimensions.width - paddingRight} 
            y2={getRsiY(70)} 
            stroke="rgba(168,85,247,0.25)" 
            strokeWidth="1.2" 
            strokeDasharray="2,2"
          />
          <line 
            x1={paddingLeft} 
            y1={getRsiY(30)} 
            x2={dimensions.width - paddingRight} 
            y2={getRsiY(30)} 
            stroke="rgba(168,85,247,0.25)" 
            strokeWidth="1.2" 
            strokeDasharray="2,2"
          />
          
          {/* Labels for thresholds */}
          <text x={dimensions.width - paddingRight + 5} y={getRsiY(70) + 3} fill="#a855f7" fontSize="8" fontFamily="monospace">70</text>
          <text x={dimensions.width - paddingRight + 5} y={getRsiY(30) + 3} fill="#a855f7" fontSize="8" fontFamily="monospace">30</text>
          <text x={paddingLeft + 5} y={rsiPaddingTop + 8} fill="#9ca3af" fontSize="9" fontWeight="bold">RSI(14)</text>

          {/* RSI line path */}
          <polyline 
            fill="none" 
            stroke="#a855f7" 
            strokeWidth="1.5" 
            points={rsiPath} 
          />
        </svg>
      </div>

      {/* Footer Info of Strategy Overlay */}
      <div className="mt-3 flex items-center gap-2.5 text-[11px] text-gray-500 font-mono">
        <Cpu className="w-4 h-4 text-amber-500/80" />
        <span>MT5 server executes 20/50/200 EMA strategy continuously with news, spread, and active drawdowns safety layers.</span>
      </div>
    </div>
  );
}
