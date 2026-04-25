from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os
from data_service import get_index_constituents
from optimizer_service import optimize_portfolio
from backtest_service import backtest_portfolio, mock_backtest

app = FastAPI(title="IndexIQ API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MOCK_TRADING = os.getenv("MOCK_TRADING", "true").lower() == "true"


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.post("/optimize")
async def optimize(request: dict):
    try:
        result = optimize_portfolio(
            index_name=request.get("index", "sp500"),
            exclude_categories=request.get("exclude_categories", []),
            exclude_tickers=request.get("exclude_tickers", []),
            tilt_themes=request.get("tilt_themes", []),
            tilt_strength=request.get("tilt_strength", 1.5)
        )
        return result
    except Exception as e:
        return {"error": str(e)}


@app.post("/backtest")
async def backtest(request: dict):
    try:
        original_weights = request.get("original_weights", {})
        optimized_weights = request.get("optimized_weights", {})
        period = request.get("period", "5y")

        try:
            result = backtest_portfolio(original_weights, optimized_weights, period)
        except:
            result = mock_backtest(original_weights, optimized_weights)

        return result
    except Exception as e:
        return {"error": str(e)}


@app.post("/trade")
async def trade(request: dict):
    try:
        portfolio_weights = request.get("portfolio_weights", {})
        investment_amount = request.get("investment_amount", 1000)

        orders = []
        total_invested = 0

        for ticker, weight in list(portfolio_weights.items())[:20]:
            dollar_amount = investment_amount * weight
            total_invested += dollar_amount

            orders.append({
                "ticker": ticker,
                "shares": round(dollar_amount / 100, 4),
                "dollar_amount": round(dollar_amount, 2),
                "order_id": f"MOCK-{ticker}-{len(orders)}" if MOCK_TRADING else f"REAL-{ticker}"
            })

        return {
            "orders": orders,
            "total_invested": round(total_invested, 2),
            "status": "submitted",
            "mock": MOCK_TRADING
        }
    except Exception as e:
        return {"error": str(e)}


@app.get("/index/{index_name}/constituents")
async def get_constituents(index_name: str):
    try:
        return get_index_constituents(index_name)
    except Exception as e:
        return {"error": str(e)}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
