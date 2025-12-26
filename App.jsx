import React, { useState } from 'react';
import axios from 'axios';
import { 
  Search, TrendingUp, TrendingDown, Calendar, DollarSign, 
  AlertCircle, LineChart, Target, Clock, BarChart3, 
  ArrowUpRight, ArrowDownRight, Info
} from 'lucide-react';
import { 
  LineChart as ReChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer, ReferenceLine 
} from 'recharts';

const InvestAI = () => {
  const [ticker, setTicker] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const analyzeStock = async () => {
    if (!ticker.trim()) {
      setError('Por favor, introduce un símbolo de ticker');
      return;
    }

    setLoading(true);
    setError('');
    setData(null);

    try {
      const response = await axios.get(`http://localhost:8000/analyze?ticker=${ticker.toUpperCase()}`);
      setData(response.data);
    } catch (err) {
      console.error('Error:', err);
      setError(err?.response?.data?.detail || 'Error al analizar la acción. Por favor, verifica el ticker e intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  const getRecommendationColor = (rec) => {
    switch(rec) {
      case 'BUY': return 'bg-green-500';
      case 'HOLD': return 'bg-amber-500';
      case 'WAIT': return 'bg-rose-500';
      default: return 'bg-slate-500';
    }
  };

  const getRecommendationIcon = (rec) => {
    switch(rec) {
      case 'BUY': return <TrendingUp className="w-8 h-8" />;
      case 'HOLD': return <Clock className="w-8 h-8" />;
      case 'WAIT': return <TrendingDown className="w-8 h-8" />;
      default: return <AlertCircle className="w-8 h-8" />;
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 font-sans selection:bg-blue-500/30">
      <div className="max-w-7xl mx-auto px-4 py-8 md:py-12">
        {/* Header */}
        <header className="text-center mb-12">
          <div className="inline-flex items-center justify-center p-3 bg-blue-600/10 rounded-2xl mb-4 border border-blue-500/20">
            <TrendingUp className="w-8 h-8 text-blue-400" />
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tight text-white mb-4 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-400">
            InvestAI
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Análisis de mercado institucional potenciado por IA y modelos de predicción estocástica.
          </p>
        </header>

        {/* Search Bar */}
        <div className="bg-slate-800/50 backdrop-blur-xl rounded-3xl border border-slate-700/50 p-6 mb-12 shadow-2xl">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-slate-500" />
              </div>
              <input
                type="text"
                value={ticker}
                onChange={(e) => setTicker(e.target.value.toUpperCase())}
                onKeyPress={(e) => e.key === 'Enter' && analyzeStock()}
                placeholder="Introducir Ticker (ej: AAPL, BTC-USD, MSFT)..."
                className="block w-full pl-11 pr-4 py-4 bg-slate-900/50 border border-slate-700/50 rounded-2xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all text-lg"
              />
            </div>
            <button
              onClick={analyzeStock}
              disabled={loading}
              className="flex items-center justify-center px-8 py-4 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 disabled:opacity-50 text-white font-bold rounded-2xl transition-all shadow-lg shadow-blue-500/20 group"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
              ) : (
                <>
                  Analizar Mercado
                  <ArrowUpRight className="ml-2 w-5 h-5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </>
              )}
            </button>
          </div>

          {error && (
            <div className="mt-6 p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center text-rose-400">
              <AlertCircle className="w-5 h-5 mr-3 flex-shrink-0" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}
        </div>

        {/* Results */}
        {data && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Main Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="col-span-1 md:col-span-2 bg-slate-800/50 backdrop-blur-xl rounded-3xl border border-slate-700/50 p-8 shadow-xl">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h2 className="text-sm font-bold text-blue-400 uppercase tracking-widest mb-1">{data.ticker}</h2>
                    <h3 className="text-4xl font-black text-white">{data.name}</h3>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-slate-400 mb-1">Precio Actual</p>
                    <p className="text-5xl font-black text-white">${data.current_price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
                  <div className="bg-slate-900/50 rounded-2xl p-4 border border-slate-700/30">
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Cap. Mercado</p>
                    <p className="text-lg font-bold text-white">{(data.market_cap / 1e12).toFixed(2)}T</p>
                  </div>
                  <div className="bg-slate-900/50 rounded-2xl p-4 border border-slate-700/30">
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">P/E Ratio</p>
                    <p className="text-lg font-bold text-white">{data.pe_ratio || 'N/A'}</p>
                  </div>
                  <div className="bg-slate-900/50 rounded-2xl p-4 border border-slate-700/30">
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Máx 52s</p>
                    <p className="text-lg font-bold text-green-400">${data['52w_high']?.toFixed(2)}</p>
                  </div>
                  <div className="bg-slate-900/50 rounded-2xl p-4 border border-slate-700/30">
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Mín 52s</p>
                    <p className="text-lg font-bold text-rose-400">${data['52w_low']?.toFixed(2)}</p>
                  </div>
                </div>
              </div>

              <div className={`${getRecommendationColor(data.recommendation)} rounded-3xl p-8 shadow-xl flex flex-col justify-between text-white relative overflow-hidden group`}>
                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-500">
                  {getRecommendationIcon(data.recommendation)}
                </div>
                <div>
                  <p className="text-sm font-black uppercase tracking-widest mb-2 opacity-80">Recomendación IA</p>
                  <h4 className="text-6xl font-black mb-4">{data.recommendation}</h4>
                </div>
                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4">
                  <div className="flex justify-between items-end">
                    <p className="text-sm font-bold opacity-80">Confianza del Modelo</p>
                    <p className="text-2xl font-black">{(data.confidence * 100).toFixed(0)}%</p>
                  </div>
                  <div className="w-full bg-black/20 rounded-full h-2 mt-3 overflow-hidden">
                    <div className="bg-white h-full transition-all duration-1000" style={{ width: `${data.confidence * 100}%` }}></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Projections */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-slate-800/50 backdrop-blur-xl rounded-3xl border border-slate-700/50 p-8 shadow-xl overflow-hidden">
                <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                  <LineChart className="w-6 h-6 mr-3 text-blue-400" />
                  Visualización de Forecast
                </h3>
                <div className="aspect-video w-full rounded-2xl overflow-hidden border border-slate-700/50 bg-slate-900/50 flex items-center justify-center">
                   <img 
                    src={`data:image/png;base64,${data.plot_base64}`} 
                    alt="Forecast Chart" 
                    className="max-w-full h-auto"
                  />
                </div>
                <div className="mt-6 flex items-start p-4 bg-blue-500/5 border border-blue-500/10 rounded-2xl">
                  <Info className="w-5 h-5 text-blue-400 mr-3 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-slate-400 leading-relaxed">
                    El gráfico muestra el rendimiento histórico de los últimos 90 días junto con una proyección estocástica a 1 año. Las líneas discontinuas representan la tendencia esperada basada en regresión log-lineal.
                  </p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-slate-800/50 backdrop-blur-xl rounded-3xl border border-slate-700/50 p-8 shadow-xl">
                  <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                    <Target className="w-6 h-6 mr-3 text-indigo-400" />
                    Objetivos de Retorno (ROI)
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { label: '1 Mes', key: '1_month', icon: <Clock className="w-4 h-4" /> },
                      { label: '3 Meses', key: '3_months', icon: <Calendar className="w-4 h-4" /> },
                      { label: '1 Año', key: '1_year', icon: <BarChart3 className="w-4 h-4" /> },
                      { label: '5 Años', key: '5_years', icon: <TrendingUp className="w-4 h-4" /> }
                    ].map((item) => {
                      const proj = data.projections[item.key];
                      const isPositive = proj.expected_return > 0;
                      return (
                        <div key={item.key} className="bg-slate-900/50 rounded-2xl p-4 border border-slate-700/30">
                          <div className="flex items-center text-slate-500 mb-2">
                            {item.icon}
                            <span className="ml-2 text-xs font-bold uppercase tracking-wider">{item.label}</span>
                          </div>
                          <div className="text-xl font-black text-white mb-1">
                            ${proj.target_price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </div>
                          <div className={`text-sm font-bold flex items-center ${isPositive ? 'text-green-400' : 'text-rose-400'}`}>
                            {isPositive ? <ArrowUpRight className="w-4 h-4 mr-1" /> : <ArrowDownRight className="w-4 h-4 mr-1" />}
                            {(proj.expected_return * 100).toFixed(2)}%
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-green-500/5 backdrop-blur-xl rounded-3xl border border-green-500/10 p-6">
                    <h4 className="text-sm font-black text-green-400 uppercase tracking-widest mb-4 flex items-center">
                      <TrendingUp className="w-4 h-4 mr-2" />
                      Argumentos (Pros)
                    </h4>
                    <ul className="space-y-3">
                      {data.reasons.map((r, i) => (
                        <li key={i} className="text-sm text-slate-300 flex items-start">
                          <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-2 mt-1.5 flex-shrink-0"></span>
                          {r}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="bg-rose-500/5 backdrop-blur-xl rounded-3xl border border-rose-500/10 p-6">
                    <h4 className="text-sm font-black text-rose-400 uppercase tracking-widest mb-4 flex items-center">
                      <AlertCircle className="w-4 h-4 mr-2" />
                      Riesgos (Cons)
                    </h4>
                    <ul className="space-y-3">
                      {data.risks.map((r, i) => (
                        <li key={i} className="text-sm text-slate-300 flex items-start">
                          <span className="w-1.5 h-1.5 bg-rose-500 rounded-full mr-2 mt-1.5 flex-shrink-0"></span>
                          {r}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Disclaimer */}
            <footer className="bg-slate-900/50 rounded-2xl p-6 border border-slate-700/30 text-center">
              <p className="text-xs text-slate-500 leading-relaxed max-w-4xl mx-auto">
                <strong className="text-slate-400 uppercase">Aviso Legal:</strong> La información proporcionada por InvestAI se basa en modelos matemáticos históricos y no garantiza resultados futuros. La inversión en bolsa conlleva riesgos significativos. Este software no constituye asesoramiento financiero profesional. Siempre realice su propia investigación y consulte con un asesor certificado antes de tomar decisiones de inversión.
              </p>
            </footer>
          </div>
        )}

        {/* Empty State */}
        {!data && !loading && (
          <div className="text-center py-20 opacity-50">
            <LineChart className="w-16 h-16 text-slate-700 mx-auto mb-4" />
            <p className="text-slate-500 font-medium">Introduce un símbolo para comenzar el análisis algorítmico.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default InvestAI;
