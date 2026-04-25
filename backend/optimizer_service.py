from data_service import get_index_constituents

def optimize_portfolio(index_name, exclude_categories, exclude_tickers, tilt_themes, tilt_strength=1.5):
    """Optimize portfolio using market-cap reweighting"""

    # Get index constituents
    index_data = get_index_constituents(index_name)
    constituents = index_data['constituents']

    # Filter and weight
    result_weights = {}
    removed_tickers = []
    tilted_tickers = []

    total_adjusted_cap = 0
    adjusted_caps = {}

    for const in constituents:
        ticker = const['ticker']

        # Check if excluded by category
        excluded_by_category = any(cat in const['categories'] for cat in exclude_categories)
        if excluded_by_category or ticker in exclude_tickers:
            removed_tickers.append(ticker)
            continue

        # Apply tilt multiplier
        multiplier = 1.0
        is_tilted = False
        for theme in tilt_themes:
            if theme in const['categories']:
                multiplier *= tilt_strength
                is_tilted = True

        if is_tilted:
            tilted_tickers.append(ticker)

        adjusted_cap = const['market_cap'] * multiplier
        adjusted_caps[ticker] = adjusted_cap
        total_adjusted_cap += adjusted_cap

    # Normalize weights
    for ticker, adjusted_cap in adjusted_caps.items():
        result_weights[ticker] = adjusted_cap / total_adjusted_cap if total_adjusted_cap > 0 else 0

    # Calculate original weights for comparison
    original_weights = {c['ticker']: c['weight'] for c in constituents}

    # Stats
    original_top10 = sorted(original_weights.items(), key=lambda x: x[1], reverse=True)[:10]
    original_top10_concentration = sum(w for _, w in original_top10)

    optimized_top10 = sorted(result_weights.items(), key=lambda x: x[1], reverse=True)[:10]
    optimized_top10_concentration = sum(w for _, w in optimized_top10)

    return {
        "original_weights": original_weights,
        "optimized_weights": result_weights,
        "removed_tickers": removed_tickers,
        "tilted_tickers": tilted_tickers,
        "stats": {
            "n_original": len(constituents),
            "n_optimized": len(result_weights),
            "n_removed": len(removed_tickers),
            "top10_concentration_original": original_top10_concentration,
            "top10_concentration_optimized": optimized_top10_concentration,
        }
    }


if __name__ == "__main__":
    result = optimize_portfolio(
        "sp500",
        exclude_categories=["tobacco", "weapons"],
        exclude_tickers=[],
        tilt_themes=["ai"],
        tilt_strength=1.5
    )
    print(f"Removed: {result['stats']['n_removed']} stocks")
    print(f"Remaining: {result['stats']['n_optimized']} stocks")
    print(f"Top 5: {sorted(result['optimized_weights'].items(), key=lambda x: x[1], reverse=True)[:5]}")
