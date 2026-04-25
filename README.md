# IndexIQ — Direct Indexing ETF Builder

A 24-hour hackathon project: Build personalized index funds by excluding companies and tilting toward themes you care about.

**Live Demo Flow**: Pick S&P 500 → Exclude tobacco stocks → Tilt toward AI → See your portfolio reoptimized → Backtest vs original → Invest with fractional shares.

## ⚡ 1-Minute Quickstart

```bash
# Terminal 1: Backend
cd backend && source venv/bin/activate && python main.py

# Terminal 2: Frontend  
cd frontend && npm run dev

# Terminal 3: Open browser
open http://localhost:3000
```

Then sign up, tap Invest, pick S&P 500, and customize your portfolio.

## 📁 Project Structure

```
indexiq/
├── frontend/                  # Next.js 15 + React 19
│   ├── app/(app)/invest       # Index picker → customization → preview → confirm
│   ├── api/                   # Proxy routes to backend
│   └── lib/supabase/          # Auth (cloned from cirel-v1)
│
└── backend/                   # Python FastAPI
    ├── main.py                # Endpoints: /optimize, /backtest, /trade
    ├── data_service.py        # Fetch S&P 500 / NASDAQ 100 / Dow 30
    ├── optimizer_service.py   # Market-cap reweighting algorithm
    └── backtest_service.py    # Mock 5-year performance comparison
```

## 🎯 Core Features

### 1. Index Selection
Choose from S&P 500, NASDAQ 100, or Dow 30

### 2. Customization
- **Exclude** categories: Tobacco, Weapons, Fossil Fuels, Gambling
- **Tilt toward** themes: ESG, AI/Tech
- Real-time reoptimization via backend

### 3. Portfolio Preview
- Your top holdings
- 5-year backtest: custom vs original index
- Volatility & risk metrics

### 4. Invest (Mock or Real Alpaca)
- Set investment amount
- See fractional shares breakdown
- Mock trading by default; real Alpaca paper trading optional

## 🔧 Backend Endpoints

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/optimize` | POST | Reweight portfolio based on exclusions/tilts |
| `/backtest` | POST | 5-year performance comparison |
| `/trade` | POST | Submit orders (mock or Alpaca) |

## 🔐 Auth

Supabase SSR (cloned from cirel-v1):
- Email/password signup
- HTTP-only session cookies
- Protected routes via `middleware.ts`

## 💰 Trading Modes

**Mock (default)**: Instant fake orders, no setup needed
- Set in `backend/.env`: `MOCK_TRADING=true`

**Real Alpaca Paper Trading**: Real market data, real order IDs
- See [ALPACA_SETUP.md](./ALPACA_SETUP.md) for 5-min setup
- Free account with $25k fake cash
- Orders submit to real Alpaca

## 🚀 What's Done

✅ Full auth flow (Supabase SSR)  
✅ Index picker UI  
✅ Customization (exclude/tilt buttons)  
✅ Portfolio optimization backend  
✅ Mock backtest (instant results)  
✅ Order confirmation flow  
✅ Mock trading endpoint  
✅ API proxy routes  

## 🎨 What's Next (if time)

⏳ Animated D3 treemap (4–6 hrs) — the big "wow" moment  
⏳ Real backtest with yfinance (1 hr)  
⏳ Alpaca paper trading integration (1 hr)  
⏳ Portfolio tracker / live positions (1 hr)  

## 📖 Detailed Docs

- **[ALPACA_SETUP.md](./ALPACA_SETUP.md)** — How to set up paper trading (5 min)
- **[PLAN.md](../.claude/plans/we-are-working-on-curried-cerf.md)** — Full architecture + decision rationale

## 🧪 Testing

1. Start both servers (see quickstart above)
2. Sign up at http://localhost:3000
3. Tap **Invest** → Pick **S&P 500**
4. Toggle **Tobacco** off → 3 stocks removed
5. Tap **Preview Portfolio** → See backtest results
6. Tap **Invest $1000** → See order confirmation ✅

## 🔗 Key Files

| File | Purpose |
|------|---------|
| `frontend/lib/supabase/` | Auth (cloned from cirel-v1) |
| `frontend/app/(app)/invest/[index]/page.tsx` | Customization page |
| `backend/optimizer_service.py` | Portfolio reweighting logic |
| `backend/backtest_service.py` | Performance comparison |

---

**Built in 24 hours for hackathon. See plan for architecture details.** 🚀
