import base64
import io
import plotly.graph_objects as go
import pandas as pd

def mk_plot_base64(hist_df: pd.DataFrame, forecast_df: pd.DataFrame, ticker: str, name: str, current_price: float):
    fig = go.Figure()
    fig.add_trace(go.Scatter(
        x=hist_df["date"], y=hist_df["close"], mode="lines+markers", name="Histórico (90d)",
        line=dict(color="#1f77b4")
    ))
    if not forecast_df.empty:
        fig.add_trace(go.Scatter(
            x=forecast_df["date"], y=forecast_df["pred"], mode="lines", name="Proyección",
            line=dict(color="#ff7f0e", dash="dash")
        ))

    fig.add_hline(y=current_price, line=dict(color="green", dash="dot"), annotation_text="Precio actual", annotation_position="top left")

    fig.update_layout(
        title=f"{ticker} — {name}",
        xaxis_title="Fecha",
        yaxis_title="Precio",
        template="plotly_white",
        legend=dict(orientation="h", yanchor="bottom", y=1.02, xanchor="right", x=1)
    )

    img_bytes = fig.to_image(format="png", scale=2)
    b64 = base64.b64encode(img_bytes).decode("utf-8")
    return b64

def safe_div(a, b):
    try:
        return a / b
    except Exception:
        return None
