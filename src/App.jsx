import React, { useState, useEffect, useRef } from "react";

const initialCashUSD = 10000;
const ratesToUSD = { USD: 1, INR: 0.012, EUR: 1.1, JPY: 0.0075 };
const tradeQty = 10;

const styles = {
  container: {
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    width: "100vw", height: "100vh", minHeight: "100vh",
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    color: "#fff", display: "flex", flexDirection: "column", overflow: "hidden"
  },
  header: { textAlign: "left", fontSize: 36, fontWeight: "bold", margin: "28px 0 18px 28px" },
  dashboard: { display: "flex", flexGrow: 1, height: "100%", width: "100%" },
  panel: { flex: 1, height: "92%", margin: 20, borderRadius: 20, boxShadow: "0 4px 24px rgba(0,0,0,0.22)", display: "flex", flexDirection: "column" },
  left: { background: "#282c3a", padding: "24px 28px", justifyContent: "flex-start" },
  right: { background: "#353563", padding: 24, overflowY: "auto" },
  label: { marginBottom: 6, fontWeight: 600, fontSize: 18 },
  input: { width: "100%", padding: 11, fontSize: 16, borderRadius: 8, border: "none", outline: "none", background: "#444659", color: "#fff", marginBottom: 14, fontWeight: 500 },
  button: { background: "linear-gradient(90deg,#ff7e5f 0%,#feb47b 52%,#ff7e5f 90%)", padding: "14px 0", fontSize: 18, fontWeight: "bold", width: "100%", border: "none", borderRadius: 10, cursor: "pointer", color: "#24242c", boxShadow: "0 2px 8px rgba(255,126,95,0.22)", margin: "15px 0 10px" },
  info: { fontSize: 18, lineHeight: 1.6, margin: "24px 0 12px" },
  loginForm: { background: "#27293d", padding: "34px 28px", borderRadius: 20, boxShadow: "0 6px 20px rgba(0,0,0,.35)", width: 340 },
  tradeTitle: { borderBottom: "2px solid #a991e3", paddingBottom: 8, marginBottom: 12, fontSize: 28, fontWeight: "bold" },
  tradeItem: { marginBottom: 11, borderBottom: "1px solid #50506e", paddingBottom: 4, fontSize: 18 }
};

function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [user, setUser] = useState({ username: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [form, setForm] = useState({ symbol: "TCS", currency: "INR", price: "", lower: "", upper: "" });
  const [ats, setAts] = useState({ price: 0, lower: 0, upper: 0, cashUSD: initialCashUSD, shares: 0, tradeLog: [] });
  const [isTradingStarted, setIsTradingStarted] = useState(false);
  const intervalRef = useRef(null);

  // Login
  const handleLogin = e => {
    e.preventDefault();
    if (user.username === "username" && user.password === "password") {
      setLoggedIn(true); setLoginError(""); resetATS();
    } else setLoginError("Invalid username or password");
  };

  // Reset states
  const resetATS = () => {
    setForm({ symbol: "TCS", currency: "INR", price: "", lower: "", upper: "" });
    setAts({ price: 0, lower: 0, upper: 0, cashUSD: initialCashUSD, shares: 0, tradeLog: [] });
    setIsTradingStarted(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  // Start trading: set ATS state from form, start interval
  const startTrading = () => {
    const price = parseFloat(form.price), lower = parseFloat(form.lower), upper = parseFloat(form.upper);
    if (!form.symbol || !form.currency || isNaN(price) || isNaN(lower) || isNaN(upper) || upper <= lower || price <= 0) {
      alert("Please enter valid info.");
      return;
    }
    setAts({ price, lower, upper, cashUSD: initialCashUSD, shares: 0, tradeLog: [] });
    setIsTradingStarted(true);
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setAts(a => {
        const np = parseFloat((a.price * (1 + (Math.random() - 0.5) * 0.02)).toFixed(2));
        return { ...a, price: np < 0.01 ? 0.01 : np };
      });
    }, 5000);
  };

  // Trading logic
  useEffect(() => {
    if (!isTradingStarted || ats.price === 0) return;
    const priceUSD = ats.price * (ratesToUSD[form.currency] || 0);
    if (priceUSD <= ats.lower && ats.cashUSD >= priceUSD * tradeQty) { // Buy
      setAts(a => ({
        ...a,
        cashUSD: a.cashUSD - priceUSD * tradeQty,
        shares: a.shares + tradeQty,
        tradeLog: [`BUY ${tradeQty} @ ${a.price} ${form.currency} (${priceUSD.toFixed(2)} USD)`, ...a.tradeLog]
      }));
    } else if (priceUSD >= ats.upper && ats.shares >= tradeQty) { // Sell
      setAts(a => ({
        ...a,
        cashUSD: a.cashUSD + priceUSD * tradeQty,
        shares: a.shares - tradeQty,
        tradeLog: [`SELL ${tradeQty} @ ${a.price} ${form.currency} (${priceUSD.toFixed(2)} USD)`, ...a.tradeLog]
      }));
    }
    // eslint-disable-next-line
  }, [ats.price]);

  useEffect(() => () => intervalRef.current && clearInterval(intervalRef.current), []);

  // Render login
  if (!loggedIn) return (
    <div style={{ ...styles.container, justifyContent: "center", alignItems: "center" }}>
      <form style={styles.loginForm} onSubmit={handleLogin}>
        <h2 style={{ textAlign: "center", marginBottom: 26, fontSize: 30, fontWeight: "bold" }}>Login to ATS</h2>
        <label style={styles.label}>Username</label>
        <input style={styles.input} value={user.username} onChange={e => setUser(u => ({ ...u, username: e.target.value }))} required />
        <label style={styles.label}>Password</label>
        <input type="password" style={styles.input} value={user.password} onChange={e => setUser(u => ({ ...u, password: e.target.value }))} required />
        {loginError && <p style={{ color: "#ff6b6b", marginBottom: 13 }}>{loginError}</p>}
        <button type="submit" style={styles.button}>Login</button>
        <div style={{ marginTop: 20, textAlign: "center", fontSize: 14, color: "#888", borderTop: "1px solid #444", paddingTop: 15 }}>
         <p style={{ margin: 0 }}><strong>Demo Access</strong></p>
         <p style={{ margin: "4px 0" }}>User: priyanshi | Pass: 2024bite040</p>
        </div>
      </form>
    </div>
  );

  return (
    <div style={styles.container}>
      <div style={styles.header}>Automated Trading System(ATS)</div>
      <div style={styles.dashboard}>
        <div style={{ ...styles.panel, ...styles.left }}>
          <label style={styles.label}>Stock Symbol</label>
          <input style={styles.input} value={form.symbol} onChange={e => setForm(f => ({ ...f, symbol: e.target.value.toUpperCase() }))} disabled={isTradingStarted} placeholder="e.g. TCS" />
          <label style={styles.label}>Currency (USD, INR, EUR, JPY)</label>
          <input style={styles.input} value={form.currency} maxLength={3} onChange={e => setForm(f => ({ ...f, currency: e.target.value.toUpperCase() }))} disabled={isTradingStarted} placeholder="e.g. INR" />
          <label style={styles.label}>Initial Price</label>
          <input style={styles.input} type="number" min={0.01} step="0.01" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} disabled={isTradingStarted} />
          <label style={styles.label}>Buy Limit (USD)</label>
          <input style={styles.input} type="number" min={0} step="0.01" value={form.lower} onChange={e => setForm(f => ({ ...f, lower: e.target.value }))} disabled={isTradingStarted} />
          <label style={styles.label}>Sell Limit (USD)</label>
          <input style={styles.input} type="number" min={form.lower} step="0.01" value={form.upper} onChange={e => setForm(f => ({ ...f, upper: e.target.value }))} disabled={isTradingStarted} />
          {!isTradingStarted
            ? <button style={styles.button} onClick={startTrading}>Start Trading</button>
            : <button style={{ ...styles.button, background: "linear-gradient(90deg, #f44336 0%, #e57373 100%)" }} onClick={resetATS}>Reset & Stop Trading</button>}
          <div style={styles.info}>
            <p><strong>Current Price:</strong> {ats.price} {form.currency}</p>
            <p><strong>Cash (USD):</strong> {ats.cashUSD.toFixed(2)}</p>
            <p><strong>Shares Owned:</strong> {ats.shares}</p>
          </div>
        </div>
        <div style={{ ...styles.panel, ...styles.right }}>
          <div style={styles.tradeTitle}>Trade Log</div>
          {ats.tradeLog.length === 0
            ? <p style={{ fontSize: 18 }}>No trades yet</p>
            : <ul style={{ listStyle: "none", padding: 0 }}>
                {ats.tradeLog.map((t, i) => <li key={i} style={styles.tradeItem}>{t}</li>)}
              </ul>}
        </div>
      </div>
    </div>
  );
}

export default App;