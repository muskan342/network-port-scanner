
import { useState } from "react";
import "./App.css";

function App() {
  const [target, setTarget] = useState("127.0.0.1");
  const [startPort, setStartPort] = useState(7995);
  const [endPort, setEndPort] = useState(8005);
  const [results, setResults] = useState([]);
  const [scanned, setScanned] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleScan() {
    setLoading(true);
    setError("");
    setResults([]);
    setScanned(0);

    try {
      const response = await fetch(
        "http://127.0.0.1:5000/api/scan",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            target,
            start_port: Number(startPort),
            end_port: Number(endPort)
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Scan failed");
      }

      setResults(data.results);
      setScanned(data.ports_scanned);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="dashboard">

      <aside className="sidebar">
        <h2>◈ NetGuard</h2>

        <p className="menu-label">MAIN MENU</p>

        <div className="menu active">▦ Dashboard</div>
        <div className="menu">⌕ Port Scanner</div>
        <div className="menu">◷ Scan History</div>
        <div className="menu">⚙ Settings</div>

        <div className="sidebar-bottom">
          <span className="status-dot"></span>
          Local Scanner
        </div>
      </aside>

      <main className="main-content">

        <header className="topbar">
          <div>
            <h1>Network Security Scanner</h1>
            <p>Monitor and analyze your authorized network targets.</p>
          </div>

          <div className="online">
            <span className="status-dot"></span>
            Dashboard
          </div>
        </header>

        <section className="stats">

          <div className="stat-card">
            <p>Ports Scanned</p>
            <h2>{scanned}</h2>
            <span>Total checked ports</span>
          </div>

          <div className="stat-card">
            <p>Open Ports</p>
            <h2 className="green">{results.length}</h2>
            <span>Detected open ports</span>
          </div>

          <div className="stat-card">
            <p>Not Detected Open</p>
            <h2>{Math.max(0, scanned - results.length)}</h2>
            <span>Other scan outcomes</span>
          </div>

        </section>

        <section className="scanner-card">

          <div className="section-heading">
            <h2>Port Scanner</h2>
            <span>TCP SCAN</span>
          </div>

          <label>Target IP Address</label>

          <input
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            placeholder="127.0.0.1"
          />

          <div className="port-inputs">

            <div>
              <label>Starting Port</label>
              <input
                type="number"
                min="1"
                max="65535"
                value={startPort}
                onChange={(e) => setStartPort(e.target.value)}
              />
            </div>

            <div>
              <label>Ending Port</label>
              <input
                type="number"
                min="1"
                max="65535"
                value={endPort}
                onChange={(e) => setEndPort(e.target.value)}
              />
            </div>

          </div>

          <button onClick={handleScan} disabled={loading}>
            {loading ? "Scanning..." : "⌕ Start Network Scan"}
          </button>

          {error && <p className="error">{error}</p>}

        </section>

        <section className="results-card">

          <div className="section-heading">
            <h2>Scan Results</h2>
            <span>{results.length} OPEN PORTS</span>
          </div>

          <div className="table-wrapper">

            <table>
              <thead>
                <tr>
                  <th>PORT</th>
                  <th>SERVICE</th>
                  <th>STATUS</th>
                </tr>
              </thead>

              <tbody>
                {results.length > 0 ? (
                  results.map((item) => (
                    <tr key={item.port}>
                      <td>{item.port}</td>
                      <td>{item.service}</td>
                      <td>
                        <span className="open-badge">
                          ● {item.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className="empty">
                      {loading
                        ? "Scanning ports..."
                        : "No results yet. Start a scan."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

          </div>
        </section>

      </main>
    </div>
  );
}

export default App;

