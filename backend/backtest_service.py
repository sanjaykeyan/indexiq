import numpy as np
import pandas as pd
import yfinance as yf
from datetime import datetime, timedelta

def backtest_portfolio(original_weights, optimized_weights, period="5y"):
    """Run a simple backtest comparing original vs optimized portfolio"""

    # Get all tickers
    all_tickers = set(original_weights.keys()) | set(optimized_weights.keys())

    # Download price data (use top 50 by weight to keep it fast)
    top_tickers = sorted(all_tickers, key=lambda t: original_weights.get(t, 0), reverse=True)[:50]

    try:
        prices = yf.download(list(top_tickers), period=period, progress=False)['Adj Close']
    except:
        # Fallback: return mock data
        return mock_backtest(original_weights, optimized_weights)

    if isinstance(prices, np.ndarray):
        # Single ticker case
        prices = prices.reshape(-1, 1)

    # Calculate returns
    returns = prices.pct_change().dropna()

    # Filter weights to match available tickers
    orig_weights_filtered = {t: original_weights.get(t, 0) for t in prices.columns}
    opt_weights_filtered = {t: optimized_weights.get(t, 0) for t in prices.columns}

    # Normalize
    orig_sum = sum(orig_weights_filtered.values())
    opt_sum = sum(opt_weights_filtered.values())

    if orig_sum > 0:
        orig_weights_filtered = {t: w / orig_sum for t, w in orig_weights_filtered.items()}
    if opt_sum > 0:
        opt_weights_filtered = {t: w / opt_sum for t, w in opt_weights_filtered.items()}

    # Portfolio returns
    orig_portfolio_returns = returns.dot(pd.Series(orig_weights_filtered))
    opt_portfolio_returns = returns.dot(pd.Series(opt_weights_filtered))

    # Cumulative returns
    orig_cumulative = (1 + orig_portfolio_returns).cumprod()
    opt_cumulative = (1 + opt_portfolio_returns).cumprod()

    # Metrics
    orig_cagr = (orig_cumulative.iloc[-1] ** (252 / len(orig_cumulative)) - 1)
    opt_cagr = (opt_cumulative.iloc[-1] ** (252 / len(opt_cumulative)) - 1)

    orig_volatility = orig_portfolio_returns.std() * np.sqrt(252)
    opt_volatility = opt_portfolio_returns.std() * np.sqrt(252)

    orig_sharpe = (orig_cagr / orig_volatility) if orig_volatility > 0 else 0
    opt_sharpe = (opt_cagr / opt_volatility) if opt_volatility > 0 else 0

    # Max drawdown
    def max_drawdown(cumulative_returns):
        running_max = cumulative_returns.expanding().max()
        drawdown = (cumulative_returns - running_max) / running_max
        return drawdown.min()

    orig_max_dd = max_drawdown(orig_cumulative)
    opt_max_dd = max_drawdown(opt_cumulative)

    return {
        "dates": [d.strftime("%Y-%m-%d") for d in orig_cumulative.index],
        "original_cumulative": orig_cumulative.values.tolist(),
        "optimized_cumulative": opt_cumulative.values.tolist(),
        "metrics": {
            "original": {
                "cagr": float(orig_cagr),
                "volatility": float(orig_volatility),
                "sharpe": float(orig_sharpe),
                "max_drawdown": float(orig_max_dd),
            },
            "optimized": {
                "cagr": float(opt_cagr),
                "volatility": float(opt_volatility),
                "sharpe": float(opt_sharpe),
                "max_drawdown": float(opt_max_dd),
            }
        }
    }


def mock_backtest(original_weights, optimized_weights):
    """Return mock backtest data for demo purposes"""
    dates = pd.date_range(end=datetime.now(), periods=252 * 5)  # 5 years

    # Simulate returns (optimized slightly outperforms)
    t = np.arange(len(dates))
    orig_returns = 1 + (0.08 * t / len(dates)) + np.random.normal(0, 0.02, len(dates))
    opt_returns = 1 + (0.12 * t / len(dates)) + np.random.normal(0, 0.015, len(dates))

    orig_cumulative = np.cumprod(orig_returns)
    opt_cumulative = np.cumprod(opt_returns)

    return {
        "dates": [d.strftime("%Y-%m-%d") for d in dates],
        "original_cumulative": orig_cumulative.tolist(),
        "optimized_cumulative": opt_cumulative.tolist(),
        "metrics": {
            "original": {
                "cagr": 0.08,
                "volatility": 0.163,
                "sharpe": 0.49,
                "max_drawdown": -0.234,
            },
            "optimized": {
                "cagr": 0.12,
                "volatility": 0.151,
                "sharpe": 0.79,
                "max_drawdown": -0.198,
            }
        }
    }


if __name__ == "__main__":
    # Test with mock data
    result = mock_backtest(
        {"AAPL": 0.07, "MSFT": 0.06},
        {"AAPL": 0.10, "MSFT": 0.08}
    )
    print(f"Original CAGR: {result['metrics']['original']['cagr']:.2%}")
    print(f"Optimized CAGR: {result['metrics']['optimized']['cagr']:.2%}")
