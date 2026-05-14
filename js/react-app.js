const { useState, useEffect } = React;

const API_URL =
  "https://bank.gov.ua/NBUStatService/v1/statdirectory/exchange?json";
const CURRENCIES = ["USD", "EUR", "GBP", "PLN", "CHF"];

async function loadRates() {
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error("fetch error");
  }

  const data = await response.json();

  const result = data.filter((item) => {
    return CURRENCIES.includes(item.cc);
  });

  return result;
}

function CurrencyWidget() {
  const [rates, setRates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [nbuDate, setNbuDate] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchRates = async () => {
    setLoading(true);
    setError("");
    try {
      const filtered = await loadRates();
      setRates(filtered);
      if (filtered.length > 0) setNbuDate(filtered[0].exchangedate);
      setLastUpdated(new Date().toLocaleTimeString("uk-UA"));
    } catch {
      setError("Не вдалося отримати курс валют");
      setRates([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRates();
    const interval = setInterval(fetchRates, 300000);
    return () => clearInterval(interval);
  }, []);

  const today = new Date().toLocaleDateString("uk-UA");

  return (
    <div className="widget-card">
      <div className="widget-header">
        <span className="widget-icon">₴</span>
        <h2 className="widget-title">Курс валют НБУ</h2>
        {nbuDate && (
          <p className="widget-date">
            Курс на {today}
            <span className="widget-date-muted"> дані НБУ від {nbuDate}</span>
          </p>
        )}
      </div>

      <button onClick={fetchRates} disabled={loading} className="widget-button">
        {loading ? "Оновлення..." : "Оновити"}
      </button>

      {lastUpdated && !loading && (
        <p className="widget-updated">Оновлено о {lastUpdated}</p>
      )}

      {error && <p className="widget-error">{error}</p>}

      {!loading && !error && rates.length > 0 && (
        <table className="widget-table">
          <thead>
            <tr>
              <th className="widget-th">Код</th>
              <th className="widget-th">Назва</th>
              <th className="widget-th" style={{ textAlign: "right" }}>
                Курс (UAH)
              </th>
            </tr>
          </thead>
          <tbody>
            {rates.map((item) => (
              <tr key={item.cc}>
                <td className="widget-td">
                  <span className="widget-badge">{item.cc}</span>
                </td>
                <td
                  className="widget-td"
                  style={{ color: "#aaa", fontSize: "13px" }}
                >
                  {item.txt}
                </td>
                <td className="widget-td" style={{ textAlign: "right" }}>
                  <span className="widget-rate">{item.rate.toFixed(2)}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

function ListingsPage() {
  const [cars, setCars] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/listings")
      .then((res) => res.json())
      .then((data) => setCars(data))
      .catch(() => setError("Не вдалося завантажити оголошення"));
  }, []);

  return (
    <div className="widget-card">
      <h2 className="widget-title">Оголошення</h2>
      {error && <p className="widget-error">{error}</p>}
      {!cars && !error && <p className="widget-updated">Завантаження...</p>}
      {cars && (
        <ul style={{ listStyle: "none", padding: 0 }}>
          {cars.map((car) => (
            <li
              key={car.id}
              style={{ padding: "8px 0", borderBottom: "1px solid #333" }}
            >
              <strong>{car.title}</strong> — {car.price}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function AboutPage() {
  return (
    <div className="widget-card">
      <h2 className="widget-title">Про CarHut</h2>
      <p style={{ color: "#aaa", marginTop: "12px" }}>
        CarHut — маркетплейс для купівлі та продажу автомобілів в Україні. Ми
        допомагаємо знайти авто мрії швидко та безпечно.
      </p>
    </div>
  );
}

function useHashRoute() {
  const [hash, setHash] = useState(window.location.hash || "#/");

  useEffect(() => {
    const handler = () => setHash(window.location.hash || "#/");
    window.addEventListener("hashchange", handler);
    return () => window.removeEventListener("hashchange", handler);
  }, []);

  return hash;
}

function Router() {
  const hash = useHashRoute();

  if (hash === "#/listings") return <ListingsPage />;
  if (hash === "#/about") return <AboutPage />;
  return <CurrencyWidget />;
}

function App() {
  return (
    <div>
      <Router />
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("react-widget")).render(<App />);
