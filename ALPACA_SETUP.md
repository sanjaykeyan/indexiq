# Alpaca Paper Trading Setup Guide

This app uses **mock trading by default** for the hackathon. Here's how to set up real Alpaca paper trading (optional, for judges).

## What is Alpaca?

Alpaca is a free, zero-commission brokerage with a paper trading mode. Paper trading lets you trade with fake money using real market data and real order flow.

## Step 1: Create a Free Alpaca Account

1. Go to **https://app.alpaca.markets/signup**
2. Sign up with your email (use the same email as the hackathon registration if possible)
3. Click "Get Started with Paper Trading"
4. Fill in basic info (first name, last name, email, password)
5. Accept the terms
6. **Verify your email** (check inbox)

That's it! You now have a paper trading account with $25,000 in fake cash.

## Step 2: Find Your API Keys

1. After signing up, log into **https://app.alpaca.markets**
2. Click your username (top right) → **Account** or **Settings**
3. Look for "API Keys" section
4. You'll see two keys:
   - **API Key** (the "public" key)
   - **Secret Key** (keep this SECRET)
5. Copy both keys

## Step 3: Add Keys to IndexIQ App

In the app, when you tap **"Connect Paper Account"**:
1. Paste your **API Key** in the first field
2. Paste your **Secret Key** in the second field
3. Tap **"Connect"**

The app stores these in your user profile and uses them to submit real paper trades.

## Step 4: Verify It Works

1. In the app, create a custom S&P 500 portfolio
2. Tap "Preview"
3. Tap "Invest $1000"
4. After it says "✅ Portfolio Invested!", check your Alpaca account:
   - Log in at https://app.alpaca.markets
   - You should see positions (stocks you bought) and your cash balance down

## Troubleshooting

### "Connection failed" or "401 Unauthorized"
- Double-check that you copied the keys correctly (no extra spaces)
- Make sure the keys are from the **Paper Trading** account, not Live Trading
- Try creating new API keys and try again

### Orders not appearing in Alpaca
- Check that you're viewing the **Paper Trading account** (not Live)
- It may take 5–10 seconds for the order to appear
- Check the "Orders" or "Activity" tab in Alpaca dashboard

### Want to see your balance?
- Alpaca dashboard shows your buying power and positions
- All transactions are simulated with fake money
- You can reset your account to $25,000 anytime in Settings

## For the Hackathon Demo

If you don't have time to set up Alpaca:
- Set `MOCK_TRADING=true` in `.env` (it's already the default)
- The app will generate fake order IDs and pretend to submit trades
- Judges still see the full flow and order breakdown

### Side-by-side comparison:
| Feature | Mock Trading | Real Alpaca |
|---------|---------|---------|
| Setup time | 0 min | 5 min |
| Real market data | No | Yes |
| Real order IDs | No | Yes |
| Impressive to judges | Good | Excellent |

**Recommendation**: Start with mock trading, get the UI/UX polished, then add Alpaca keys if you have 30 min to spare.

---

## Questions?

- Alpaca Support: https://support.alpaca.markets
- Paper Trading Docs: https://docs.alpaca.markets/api-references/trading-api
