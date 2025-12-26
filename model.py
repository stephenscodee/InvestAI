from datetime import datetime, timedelta
import numpy as np
import pandas as pd
import yfinance as yf
from sklearn.linear_model import LinearRegression
from app.utils import mk_plot_base64, safe_div
import warnings

warnings.filterwarnings("ignore")

def fetch_history(ticker, period="5y", interval="1d"):
    tk = yf.Ticker(ticker)
    hist = tk.history(period=period, interval=interval, actions=False)
    if hist.empty:
        raise ValueError(f"No se encontraron datos históricos para {ticker}")
    hist = hist.reset_index()
    hist = hist[["Date", "Close"]]
    hist.columns = ["date", "close"]
    hist["date"] = pd.to_datetime(hist["date"])
    return hist, tk

def simple_forecast(hist, days_ahead=365):
    df = hist.copy()
    df = df.dropna()
    df["t"] = (df["date"] - df["date"].min()).dt.days.values.reshape(-1, 1)
    df["y"] = np.log(df["close"].values + 1e-9)
    X = df[["t"]].values
    y = df["y"].values
    model = LinearRegression().fit(X, y)
    last_date = df["date"].max()
    future_dates = [last_date + timedelta(days=int(i)) for i in range(1, days_ahead + 1)]
    t_future = np.array([(d - df["date"].min()).days for d in future_dates]).reshape(-1, 1)
    y_pred = model.predict(t_future)
    price_pred = np.exp(y_pred)
    res = pd.DataFrame({"date": future_dates, "pred": price_pred})
    return res, model, np.std(y - model.predict(X))

def compute_projections(current_price, forecast_df, horizons_days):
    results = {}
    for name, days in horizons_days.items():
        if days <= 0:
            results[name] = None
            continue
        idx = min(days - 1, len(forecast_df) - 1)
        price = float(forecast_df.iloc[idx]["pred"])
        rtn = safe_div(price - current_price, current_price)
        results[name] = {"target_price": round(price, 4), "expected_return": round(float(rtn), 6)}
    return results

def recommendation_logic(proj_1y_return, pe_ratio, volatility, recent_momentum):
    label = "HOLD"
    if proj_1y_return is None:
        label = "WAIT"
    elif proj_1y_return > 0.25:
        label = "BUY"
    elif proj_1y_return < 0:
        label = "WAIT"
    else:
        label = "HOLD"

    conf = 0.6
    conf -= min(0.3, volatility * 2)
    conf += 0.15 * np.tanh(recent_momentum * 5)
    if pe_ratio is not None and pe_ratio > 100:
        conf -= 0.15
    conf = max(0.05, min(0.98, conf))
    return label, round(float(conf), 4)

def analyze_ticker(ticker: str):
    hist, tk = fetch_history(ticker, period="5y", interval="1d")
    current_price = float(hist["close"].iloc[-1])
    info = tk.info if hasattr(tk, "info") else {}
    market_cap = info.get("marketCap")
    pe_ratio = info.get("trailingPE") or info.get("forwardPE")
    week52_high = info.get("fiftyTwoWeekHigh")
    week52_low = info.get("fiftyTwoWeekLow")
    short_name = info.get("shortName") or ticker

    hist["returns_1d"] = hist["close"].pct_change()
    volatility = float(hist["returns_1d"].std() * np.sqrt(252))
    recent = hist.tail(30)
    recent_momentum = float(safe_div(recent["close"].iloc[-1] - recent["close"].iloc[0], recent["close"].iloc[0]))

    try:
        from prophet import Prophet
        dfp = hist.rename(columns={"date": "ds", "close": "y"})[["ds", "y"]]
        m = Prophet(daily_seasonality=True)
        m.fit(dfp)
        future = m.make_future_dataframe(periods=365*5)
        forecast = m.predict(future)
        forecast_df = forecast[["ds", "yhat"]].rename(columns={"ds": "date", "yhat": "pred"})
        forecast_df = forecast_df[forecast_df["date"] > hist["date"].max()]
        model_err = float(np.std(np.log(hist["close"]) - np.log(m.predict(dfp)["yhat"])))
    except Exception:
        forecast_df, lr_model, model_err = simple_forecast(hist, days_ahead=365 * 5)

    horizons_days = {
        "1_month": 30,
        "3_months": 90,
        "6_months": 180,
        "1_year": 365,
        "3_years": 365 * 3,
        "5_years": 365 * 5,
    }
    projections = compute_projections(current_price, forecast_df.reset_index(drop=True), horizons_days)
    proj_1y_return = projections["1_year"]["expected_return"] if projections.get("1_year") else None
    label, confidence = recommendation_logic(proj_1y_return, pe_ratio, volatility, recent_momentum)

    reasons = []
    risks = []
    if label == "BUY":
        reasons.append("Proyección 1 año positiva y significativa.")
        if pe_ratio and pe_ratio < 30:
            reasons.append("Relación P/E moderada en comparación con el crecimiento implícito.")
        if recent_momentum > 0.05:
            reasons.append("Momento positivo en el último mes.")
    elif label == "HOLD":
        reasons.append("Proyección 1 año moderada; mantener posición actual puede ser prudente.")
        if pe_ratio and pe_ratio < 20:
            reasons.append("Valoración por P/E está en rangos razonables.")
    else:
        reasons.append("Proyección 1 año negativa o incierta; mejor esperar o reducir exposición.")
        risks.append("Proyección del modelo muestra retornos negativos a 1 año.")

    if volatility > 0.6:
        risks.append("Alta volatilidad histórica: precio puede moverse bruscamente.")
    if pe_ratio and pe_ratio > 50:
        risks.append("Muy alta valoración relativa (P/E elevada).")
    if market_cap and market_cap < 1e9:
        risks.append("Baja capitalización de mercado - mayor riesgo y menor liquidez.")

    hist90 = hist[hist["date"] >= (hist["date"].max() - pd.Timedelta(days=90))].copy()
    forecast_1y = forecast_df[forecast_df["date"] <= (hist["date"].max() + pd.Timedelta(days=365))].copy()
    img_b64 = mk_plot_base64(hist90, forecast_1y, ticker, short_name, current_price)

    result = {
        "ticker": ticker,
        "name": short_name,
        "current_price": round(current_price, 6),
        "market_cap": market_cap,
        "pe_ratio": round(float(pe_ratio), 4) if pe_ratio else None,
        "52w_high": week52_high,
        "52w_low": week52_low,
        "volatility_annual": round(volatility, 6),
        "recent_momentum_30d": round(recent_momentum, 6),
        "projections": projections,
        "recommendation": label,
        "confidence": confidence,
        "model_error": model_err,
        "reasons": reasons,
        "risks": risks,
        "plot_base64": img_b64,
        "generated_at": datetime.utcnow().isoformat() + "Z",
    }
    return result
