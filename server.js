const express = require('express');
const path = require('path');
const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

let state = {
  auto: false,
  eaEnabled: false,
  eaConnected: false,
  broker: '-',
  eaLogin: '',
  eaServer: '',
  eaAccountType: '',
  eaCurrency: 'USD',
  equity: 0,
  equityUSD: 0,
  balance: 0,
  equityUpdated: null,
  latestSignal: null,
  flipTradesToday: 0,
  closeAllAt: 0
};

app.get('/api/status', (req, res) => res.json(state));
app.post('/auto', (req, res) => { state.auto = !!req.body.on; res.json({ok:true}); });
app.post('/ea/control', (req, res) => {
  if (req.body.action === 'start') state.eaEnabled = true;
  if (req.body.action === 'stop') state.eaEnabled = false;
  if (req.body.action === 'closeAll') state.closeAllAt = Date.now();
  res.json({ok:true});
});
app.post('/mt5', (req, res) => {
  const b = req.body || {};
  state.eaConnected = true;
  state.broker = b.broker || '-';
  state.eaLogin = b.login || '';
  state.eaServer = b.server || '';
  state.eaAccountType = b.accountType || '';
  state.eaCurrency = b.currency || 'USD';
  state.equity = Number(b.equity || 0);
  state.balance = Number(b.balance || 0);
  state.equityUSD = (state.eaCurrency === 'USC' || state.eaCurrency === 'USCent')
    ? +(state.equity / 100).toFixed(2) : state.equity;
  state.equityUpdated = Date.now();
  res.json({
    enabled: state.eaEnabled,
    closeAll: state.closeAllAt,
    id: state.latestSignal ? state.latestSignal.id : 0,
    ...(state.latestSignal || {})
  });
});
app.get('/api/watchlist', (req, res) => res.json([
  {name:'Volatility 75', price:'-', bestScore:0, bestStrategy:'Waiting', direction:'', flipEnabled:true},
  {name:'Volatility 50', price:'-', bestScore:0, bestStrategy:'Waiting', direction:'', flipEnabled:false},
  {name:'Boom 1000', price:'-', bestScore:0, bestStrategy:'Waiting', direction:'', flipEnabled:false},
  {name:'Crash 1000', price:'-', bestScore:0, bestStrategy:'Waiting', direction:'', flipEnabled:false}
]));
app.get('/api/ai', (req, res) => res.json({
  regime: 'Waiting for data',
  strategies: [{name:'Slatta Core', status:'ACTIVE', winRate:0, weight:1, trades:0}]
}));
app.get('/api/stats', (req, res) => res.json([]));
app.get('/api/history', (req, res) => res.json([]));
app.get('/api/candles', (req, res) => {
  let price = 1000, candles = [];
  for (let i = 0; i < 80; i++) {
    const open = price;
    const close = open + (Math.random() - 0.5) * 8;
    candles.push({open, close, high: Math.max(open, close) + Math.random()*3, low: Math.min(open, close) - Math.random()*3});
    price = close;
  }
  res.json({candles, drawings: [], signal: state.latestSignal});
});
app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Slatta running on ' + PORT));
