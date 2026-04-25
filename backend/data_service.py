import pandas as pd
import yfinance as yf
import json
from functools import lru_cache
from datetime import datetime, timedelta

SECTOR_MAP = {
    "tobacco": ["MO", "PM", "BTI"],
    "weapons": ["LMT", "RTX", "NOC", "GD", "BA"],
    "fossil_fuels": ["XOM", "CVX", "COP", "PSX", "MPC", "VLO", "HAL"],
    "gambling": ["MGM", "CZR", "WYNN", "LVS", "PENN"],
    "esg": ["NEE", "ENPH", "SEDG", "TSLA", "GEV"],
    "ai": ["NVDA", "MSFT", "GOOGL", "META", "AMD", "PLTR", "SNOW", "UPST"],
}

INDEX_CONSTITUENTS = {
    "sp500": [
        "AAPL", "MSFT", "NVDA", "GOOGL", "AMZN", "META", "TSLA", "BERKB", "JPMCO", "V",
        "WMT", "PG", "JNJ", "XOM", "CVX", "KO", "PEP", "MCD", "DIS", "BA",
        "LMT", "AMD", "QCOM", "CSCO", "INTC", "ORCL", "ADBE", "ACN", "AVGO", "NFLX",
        "NVIDAB", "CRM", "SNPS", "IBM", "AMAT", "MU", "ASML", "LRCX", "KLAC", "CDNS",
        "MRVL", "ADSK", "TEAM", "DKNG", "SPLK", "OKTA", "PALO", "SQ", "RBLX", "COIN",
        "DASH", "HOOD", "PENN", "MGM", "WYNN", "LVS", "CZR", "YELL", "ERI", "GLIBA"
    ],
    "nasdaq100": [
        "AAPL", "MSFT", "NVDA", "GOOGL", "AMZN", "META", "TSLA", "PCAR", "ADBE", "ASML",
        "LRCX", "AMZN", "ORCL", "NFLX", "QCOM", "CSCO", "INTU", "SNPS", "MDLZ", "REGN",
        "AMD", "KLAC", "MARVL", "ADSK", "AVGO", "TEAM", "DXCM", "SPLK", "PANW", "OKTA",
        "ANSS", "ABNB", "MSTR", "NULS", "SGEN", "FAST", "CPRT", "EXPE", "PAYX", "AVGO"
    ],
    "dow30": [
        "AAPL", "MSFT", "NVDA", "GOOGL", "AMZN", "JPMC", "V", "WMT", "PG", "JNJ",
        "XOM", "UNH", "HD", "DIS", "KO", "CSCO", "VZ", "IBM", "INTC", "MRK",
        "AMEX", "BA", "CAT", "CIVI", "GE", "GS", "MMM", "TRV", "MO", "TT"
    ]
}

def get_category_tags(ticker):
    """Get category tags for a ticker"""
    tags = []
    for category, tickers in SECTOR_MAP.items():
        if ticker in tickers:
            tags.append(category)
    return tags

def get_index_constituents(index_name):
    """Get constituents for an index with weights and metadata"""
    if index_name not in INDEX_CONSTITUENTS:
        raise ValueError(f"Unknown index: {index_name}")

    tickers = INDEX_CONSTITUENTS[index_name]

    # Fetch market cap data
    tickers_str = " ".join(tickers)
    try:
        data = yf.download(tickers_str, period="1d", progress=False, ignore_ioexceptions=True)
        market_caps = {}
        prices = {}

        for ticker in tickers:
            try:
                info = yf.Ticker(ticker).info
                market_caps[ticker] = info.get('marketCap', 1000000000)
                prices[ticker] = info.get('currentPrice', 100)
            except:
                market_caps[ticker] = 1000000000
                prices[ticker] = 100
    except:
        market_caps = {t: 1000000000 for t in tickers}
        prices = {t: 100 for t in tickers}

    # Calculate weights
    total_market_cap = sum(market_caps.values())

    constituents = []
    for ticker in tickers:
        weight = market_caps[ticker] / total_market_cap if total_market_cap > 0 else 1 / len(tickers)
        constituents.append({
            "ticker": ticker,
            "weight": weight,
            "market_cap": market_caps[ticker],
            "price": prices[ticker],
            "categories": get_category_tags(ticker),
        })

    # Sort by weight
    constituents.sort(key=lambda x: x['weight'], reverse=True)

    return {
        "index": index_name,
        "as_of": datetime.now().isoformat(),
        "constituents": constituents,
    }

if __name__ == "__main__":
    # Test
    data = get_index_constituents("sp500")
    print(f"Index: {data['index']}")
    print(f"Total constituents: {len(data['constituents'])}")
    print(f"Top 3: {[c['ticker'] for c in data['constituents'][:3]]}")
