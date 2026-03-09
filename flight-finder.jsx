import { useState, useEffect, useRef } from "react";

const AIRLINES = [
  { name: "LATAM", url: (from, to, date) => `https://www.latamairlines.com/us/en/flight-offers?origin=${from}&destination=${to}&outbound=${date}&adt=1`, icon: "✦" },
  { name: "Avianca", url: (from, to, date) => `https://www.avianca.com/en/booking/choose-origin-destination/?origin=${from}&destination=${to}&departure=${date}&adults=1`, icon: "◆" },
  { name: "Copa Airlines", url: (from, to, date) => `https://www.copaair.com/en/web/us/search-flights?origin=${from}&destination=${to}&date=${date}&adults=1`, icon: "◉" },
  { name: "Spirit", url: (from, to, date) => `https://www.spirit.com/book/flights?from=${from}&to=${to}&departDate=${date}&adults=1`, icon: "▲" },
  { name: "Wingo", url: (from, to, date) => `https://www.wingo.com/en/flight-search#/${from}/${to}/${date}/1/0/0/Economy`, icon: "◈" },
  { name: "JetBlue", url: (from, to, date) => `https://www.jetblue.com/booking/flights?from=${from}&to=${to}&depart=${date}&isMultiCity=false&noOfRoute=1&adults=1`, icon: "◇" },
  { name: "American Airlines", url: (from, to, date) => `https://www.aa.com/booking/find-flights?tripType=oneWay&oCityName=${from}&dCityName=${to}&departDate=${date}&numAdults=1`, icon: "★" },
  { name: "United Airlines", url: (from, to, date) => `https://www.united.com/en/us/flights/${from}/${to}/${date}`, icon: "◎" },
];

const META_SEARCHES = [
  { name: "Google Flights", url: (from, to, date) => `https://www.google.com/travel/flights/search?tfs=CBwQAhojagcIARIDJFK*EgoyMDI1LTA2LTI1QAFIAXABggELCP___________wE`, urlSimple: (from, to, date) => `https://www.google.com/travel/flights?q=flights+from+${from}+to+${to}+on+${date}`, icon: "⬡", color: "#4285F4" },
  { name: "Kayak", url: (from, to, date) => `https://www.kayak.com/flights/${from}-${to}/${date}?sort=price_a`, icon: "⬢", color: "#FF690F" },
  { name: "Skyscanner", url: (from, to, date) => `https://www.skyscanner.com/transport/flights/${from}/${to}/${date}/`, icon: "◐", color: "#0770E3" },
  { name: "Momondo", url: (from, to, date) => `https://www.momondo.com/flight-search/${from}-${to}/${date}?sort=price_a`, icon: "◑", color: "#6B2D8B" },
  { name: "Priceline", url: (from, to, date) => `https://www.priceline.com/flights/search?originCode=${from}&destinationCode=${to}&departDate=${date}&passengers=1`, icon: "◒", color: "#003580" },
];

const POPULAR_ROUTES = [
  { from: "BOG", to: "MIA", label: "Bogotá → Miami" },
  { from: "MEX", to: "JFK", label: "CDMX → New York" },
  { from: "GRU", to: "MAD", label: "São Paulo → Madrid" },
  { from: "SCL", to: "LIM", label: "Santiago → Lima" },
  { from: "BOG", to: "MAD", label: "Bogotá → Madrid" },
  { from: "MDE", to: "MIA", label: "Medellín → Miami" },
];

const TIPS = [
  { icon: "🕵️", title: "Modo incógnito", desc: "Abre cada aerolínea en una ventana de incógnito para evitar que los cookies aumenten los precios." },
  { icon: "🔄", title: "Limpia cookies antes", desc: "Borra las cookies del navegador y usa una VPN si detectas que los precios suben cada vez que buscas." },
  { icon: "📅", title: "Martes y miércoles", desc: "Los boletos suelen ser más baratos si buscas martes o miércoles. El fin de semana los precios suben." },
  { icon: "✈️", title: "Directo a la fuente", desc: "Esta herramienta te lleva directo al sitio de la aerolínea — sin intermediarios que encarezcan el boleto." },
  { icon: "🗓️", title: "47 días de anticipación", desc: "El punto óptimo para vuelos internacionales es comprar ~47 días antes del viaje." },
  { icon: "🌍", title: "Cambia el país del sitio", desc: "Accede al sitio desde el país destino (con VPN) — a veces los precios locales son menores." },
];

export default function FlightFinder() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [date, setDate] = useState("");
  const [searched, setSearched] = useState(false);
  const [activeTab, setActiveTab] = useState("airlines");
  const [copied, setCopied] = useState(false);
  const resultsRef = useRef(null);

  const today = new Date().toISOString().split("T")[0];

  const handleSearch = () => {
    if (!from || !to || !date) return;
    setSearched(true);
    setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
  };

  const swapRoutes = () => {
    setFrom(to);
    setTo(from);
  };

  const applyRoute = (route) => {
    setFrom(route.from);
    setTo(route.to);
  };

  const copyPrivacyGuide = () => {
    const guide = `🛡️ GUÍA ANTI-RASTREO PARA VUELOS BARATOS\n\n1. Abre este enlace en modo incógnito (Ctrl+Shift+N)\n2. Borra cookies antes de buscar\n3. Usa una VPN con servidor en el país destino\n4. Busca martes/miércoles para mejores precios\n5. Compara siempre directo en la aerolínea\n6. Idealmente compra 47 días antes\n\nGenerado por FlightSpy — ve directo a la fuente.`;
    navigator.clipboard.writeText(guide);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatDate = (d) => d.replace(/-/g, "");

  return (
    <div style={{
      minHeight: "100vh",
      background: "#050A14",
      fontFamily: "'Courier New', Courier, monospace",
      color: "#E0E8FF",
      overflowX: "hidden",
    }}>
      {/* Scanlines overlay */}
      <div style={{
        position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0,
        background: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,255,150,0.015) 2px, rgba(0,255,150,0.015) 4px)",
      }} />

      {/* Grid background */}
      <div style={{
        position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0,
        backgroundImage: "linear-gradient(rgba(0,255,150,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,150,0.04) 1px, transparent 1px)",
        backgroundSize: "40px 40px",
      }} />

      <div style={{ position: "relative", zIndex: 1 }}>

        {/* HEADER */}
        <header style={{
          borderBottom: "1px solid rgba(0,255,150,0.2)",
          padding: "20px 24px",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          background: "rgba(5,10,20,0.9)",
          backdropFilter: "blur(10px)",
          position: "sticky", top: 0, zIndex: 100,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{
              width: 36, height: 36, border: "1px solid #00FF96",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 18, color: "#00FF96",
              boxShadow: "0 0 12px rgba(0,255,150,0.3)",
            }}>✈</div>
            <div>
              <div style={{ fontSize: 16, fontWeight: "bold", letterSpacing: "0.15em", color: "#00FF96" }}>
                FLIGHTSPY
              </div>
              <div style={{ fontSize: 10, color: "#4A5568", letterSpacing: "0.1em" }}>
                VE DIRECTO A LA FUENTE · SIN RASTREADORES
              </div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <div style={{
              padding: "4px 12px", border: "1px solid rgba(0,255,150,0.3)",
              fontSize: 10, color: "#00FF96", letterSpacing: "0.1em",
            }}>
              🛡️ ANTI-COOKIE
            </div>
            <div style={{
              padding: "4px 12px", border: "1px solid rgba(0,150,255,0.3)",
              fontSize: 10, color: "#00AAFF", letterSpacing: "0.1em",
            }}>
              MICRO SAAS
            </div>
          </div>
        </header>

        {/* HERO */}
        <section style={{ padding: "60px 24px 40px", maxWidth: 800, margin: "0 auto", textAlign: "center" }}>
          <div style={{ fontSize: 11, letterSpacing: "0.3em", color: "#00FF96", marginBottom: 16 }}>
            ▸ SISTEMA DE BÚSQUEDA DE VUELOS SIN MANIPULACIÓN
          </div>
          <h1 style={{
            fontSize: "clamp(32px, 5vw, 56px)",
            fontWeight: "normal",
            letterSpacing: "0.05em",
            lineHeight: 1.1,
            margin: "0 0 16px",
            textShadow: "0 0 40px rgba(0,255,150,0.2)",
          }}>
            Encuentra vuelos baratos<br />
            <span style={{ color: "#00FF96" }}>sin que te rastreen.</span>
          </h1>
          <p style={{ color: "#718096", fontSize: 14, letterSpacing: "0.05em", maxWidth: 500, margin: "0 auto" }}>
            Te enviamos directo a la aerolínea y a los metabuscadores más honestos. Los cookies y rastreadores aumentan los precios cada vez que buscas — esta herramienta rompe ese ciclo.
          </p>
        </section>

        {/* SEARCH BOX */}
        <section style={{ padding: "0 24px 40px", maxWidth: 800, margin: "0 auto" }}>
          <div style={{
            border: "1px solid rgba(0,255,150,0.25)",
            background: "rgba(0,255,150,0.03)",
            padding: "28px",
          }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr 1fr", gap: 12, alignItems: "end", flexWrap: "wrap" }}>

              {/* FROM */}
              <div>
                <label style={{ fontSize: 10, letterSpacing: "0.2em", color: "#4A5568", display: "block", marginBottom: 8 }}>
                  CÓDIGO ORIGEN (IATA)
                </label>
                <input
                  value={from}
                  onChange={e => setFrom(e.target.value.toUpperCase().slice(0, 3))}
                  placeholder="BOG"
                  maxLength={3}
                  style={{
                    width: "100%", background: "rgba(0,0,0,0.5)",
                    border: "1px solid rgba(0,255,150,0.3)",
                    color: "#00FF96", fontSize: 22, fontFamily: "inherit",
                    padding: "12px 16px", outline: "none", letterSpacing: "0.2em",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              {/* SWAP */}
              <div style={{ paddingBottom: 4 }}>
                <button
                  onClick={swapRoutes}
                  style={{
                    background: "none", border: "1px solid rgba(0,255,150,0.2)",
                    color: "#00FF96", cursor: "pointer", fontSize: 18, padding: "14px 12px",
                    fontFamily: "inherit",
                  }}
                  title="Intercambiar"
                >⇄</button>
              </div>

              {/* TO */}
              <div>
                <label style={{ fontSize: 10, letterSpacing: "0.2em", color: "#4A5568", display: "block", marginBottom: 8 }}>
                  CÓDIGO DESTINO (IATA)
                </label>
                <input
                  value={to}
                  onChange={e => setTo(e.target.value.toUpperCase().slice(0, 3))}
                  placeholder="MIA"
                  maxLength={3}
                  style={{
                    width: "100%", background: "rgba(0,0,0,0.5)",
                    border: "1px solid rgba(0,255,150,0.3)",
                    color: "#00FF96", fontSize: 22, fontFamily: "inherit",
                    padding: "12px 16px", outline: "none", letterSpacing: "0.2em",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              {/* DATE */}
              <div>
                <label style={{ fontSize: 10, letterSpacing: "0.2em", color: "#4A5568", display: "block", marginBottom: 8 }}>
                  FECHA DE SALIDA
                </label>
                <input
                  type="date"
                  value={date}
                  min={today}
                  onChange={e => setDate(e.target.value)}
                  style={{
                    width: "100%", background: "rgba(0,0,0,0.5)",
                    border: "1px solid rgba(0,255,150,0.3)",
                    color: "#E0E8FF", fontSize: 14, fontFamily: "inherit",
                    padding: "14px 16px", outline: "none",
                    boxSizing: "border-box", colorScheme: "dark",
                  }}
                />
              </div>
            </div>

            {/* Popular routes */}
            <div style={{ marginTop: 16 }}>
              <div style={{ fontSize: 10, letterSpacing: "0.15em", color: "#4A5568", marginBottom: 8 }}>
                RUTAS POPULARES →
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {POPULAR_ROUTES.map(r => (
                  <button key={r.label} onClick={() => applyRoute(r)} style={{
                    background: "none", border: "1px solid rgba(0,255,150,0.15)",
                    color: "#718096", cursor: "pointer", fontSize: 11,
                    padding: "4px 10px", fontFamily: "inherit", letterSpacing: "0.05em",
                    transition: "all 0.2s",
                  }}
                    onMouseEnter={e => { e.target.style.borderColor = "rgba(0,255,150,0.5)"; e.target.style.color = "#00FF96"; }}
                    onMouseLeave={e => { e.target.style.borderColor = "rgba(0,255,150,0.15)"; e.target.style.color = "#718096"; }}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleSearch}
              disabled={!from || !to || !date}
              style={{
                marginTop: 20, width: "100%",
                background: from && to && date ? "#00FF96" : "rgba(0,255,150,0.1)",
                color: from && to && date ? "#050A14" : "#2D3748",
                border: "none", padding: "16px", cursor: from && to && date ? "pointer" : "not-allowed",
                fontSize: 13, fontFamily: "inherit", fontWeight: "bold",
                letterSpacing: "0.2em", transition: "all 0.2s",
              }}
            >
              ▸ BUSCAR EN TODAS LAS FUENTES
            </button>
          </div>
        </section>

        {/* RESULTS */}
        {searched && (
          <section ref={resultsRef} style={{ padding: "0 24px 40px", maxWidth: 800, margin: "0 auto" }}>

            <div style={{
              padding: "12px 16px", background: "rgba(0,255,150,0.05)",
              border: "1px solid rgba(0,255,150,0.2)", marginBottom: 24,
              display: "flex", alignItems: "center", gap: 12,
            }}>
              <span style={{ color: "#00FF96", fontSize: 12 }}>⚡</span>
              <span style={{ fontSize: 11, letterSpacing: "0.1em", color: "#718096" }}>
                RUTA: <span style={{ color: "#00FF96" }}>{from} → {to}</span> · FECHA: <span style={{ color: "#00FF96" }}>{date}</span>
                · Haz clic en cada enlace en <strong style={{ color: "#FFD700" }}>modo incógnito</strong>
              </span>
            </div>

            {/* TABS */}
            <div style={{ display: "flex", gap: 0, marginBottom: 0, borderBottom: "1px solid rgba(0,255,150,0.15)" }}>
              {["airlines", "meta", "tips"].map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)} style={{
                  background: "none",
                  borderTop: activeTab === tab ? "1px solid #00FF96" : "1px solid transparent",
                  borderLeft: activeTab === tab ? "1px solid #00FF96" : "1px solid transparent",
                  borderRight: activeTab === tab ? "1px solid #00FF96" : "1px solid transparent",
                  borderBottom: "none",
                  color: activeTab === tab ? "#00FF96" : "#4A5568",
                  padding: "10px 20px", cursor: "pointer", fontSize: 11,
                  fontFamily: "inherit", letterSpacing: "0.15em",
                  marginBottom: activeTab === tab ? "-1px" : 0,
                  background: activeTab === tab ? "rgba(0,255,150,0.05)" : "none",
                }}>
                  {tab === "airlines" ? "✈ AEROLÍNEAS" : tab === "meta" ? "⬡ METABUSCADORES" : "🛡️ CONSEJOS"}
                </button>
              ))}
            </div>

            <div style={{
              border: "1px solid rgba(0,255,150,0.15)",
              borderTop: "none",
              padding: "24px",
              background: "rgba(0,0,0,0.3)",
            }}>

              {activeTab === "airlines" && (
                <div>
                  <p style={{ fontSize: 11, color: "#4A5568", letterSpacing: "0.1em", marginTop: 0, marginBottom: 20 }}>
                    COMPRA DIRECTO → SIN COMISIÓN DE INTERMEDIARIOS. ABRE CADA UNO EN INCÓGNITO.
                  </p>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 12 }}>
                    {AIRLINES.map(a => (
                      <a
                        key={a.name}
                        href={a.url(from, to, date)}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: "flex", alignItems: "center", gap: 10,
                          padding: "14px 16px",
                          border: "1px solid rgba(0,255,150,0.15)",
                          textDecoration: "none", color: "#E0E8FF",
                          background: "rgba(0,0,0,0.3)",
                          transition: "all 0.2s",
                          fontSize: 13, letterSpacing: "0.05em",
                        }}
                        onMouseEnter={e => {
                          e.currentTarget.style.borderColor = "rgba(0,255,150,0.6)";
                          e.currentTarget.style.background = "rgba(0,255,150,0.07)";
                          e.currentTarget.style.color = "#00FF96";
                        }}
                        onMouseLeave={e => {
                          e.currentTarget.style.borderColor = "rgba(0,255,150,0.15)";
                          e.currentTarget.style.background = "rgba(0,0,0,0.3)";
                          e.currentTarget.style.color = "#E0E8FF";
                        }}
                      >
                        <span style={{ color: "#00FF96", fontSize: 16 }}>{a.icon}</span>
                        <span>{a.name}</span>
                        <span style={{ marginLeft: "auto", fontSize: 10, opacity: 0.4 }}>↗</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "meta" && (
                <div>
                  <p style={{ fontSize: 11, color: "#4A5568", letterSpacing: "0.1em", marginTop: 0, marginBottom: 20 }}>
                    USA METABUSCADORES PARA COMPARAR — LUEGO COMPRA DIRECTO EN LA AEROLÍNEA.
                  </p>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {META_SEARCHES.map(m => (
                      <a
                        key={m.name}
                        href={m.urlSimple ? m.urlSimple(from, to, date) : m.url(from, to, date)}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: "flex", alignItems: "center", gap: 16,
                          padding: "16px 20px",
                          border: "1px solid rgba(255,255,255,0.08)",
                          textDecoration: "none", color: "#E0E8FF",
                          background: "rgba(0,0,0,0.2)",
                          transition: "all 0.2s",
                        }}
                        onMouseEnter={e => {
                          e.currentTarget.style.borderColor = m.color + "88";
                          e.currentTarget.style.background = m.color + "11";
                        }}
                        onMouseLeave={e => {
                          e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
                          e.currentTarget.style.background = "rgba(0,0,0,0.2)";
                        }}
                      >
                        <span style={{ fontSize: 20, color: m.color }}>{m.icon}</span>
                        <div>
                          <div style={{ fontSize: 14, fontWeight: "bold", letterSpacing: "0.05em" }}>{m.name}</div>
                          <div style={{ fontSize: 10, color: "#4A5568", letterSpacing: "0.05em", marginTop: 2 }}>
                            Comparador — {from} → {to} · {date}
                          </div>
                        </div>
                        <span style={{ marginLeft: "auto", fontSize: 18, color: m.color, opacity: 0.7 }}>↗</span>
                      </a>
                    ))}
                  </div>
                  <div style={{
                    marginTop: 16, padding: "12px 16px",
                    border: "1px solid rgba(255,215,0,0.2)",
                    background: "rgba(255,215,0,0.03)",
                    fontSize: 11, color: "#A0856A", letterSpacing: "0.08em",
                  }}>
                    ⚠ RECUERDA: Los metabuscadores a veces cobran comisión. Úsalos solo para comparar precios — luego ve directamente a la aerolínea.
                  </div>
                </div>
              )}

              {activeTab === "tips" && (
                <div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 12 }}>
                    {TIPS.map(t => (
                      <div key={t.title} style={{
                        padding: "16px", border: "1px solid rgba(0,255,150,0.1)",
                        background: "rgba(0,0,0,0.2)",
                      }}>
                        <div style={{ fontSize: 22, marginBottom: 8 }}>{t.icon}</div>
                        <div style={{ fontSize: 12, color: "#00FF96", letterSpacing: "0.1em", marginBottom: 6 }}>{t.title.toUpperCase()}</div>
                        <div style={{ fontSize: 12, color: "#718096", lineHeight: 1.6 }}>{t.desc}</div>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={copyPrivacyGuide}
                    style={{
                      marginTop: 20, width: "100%",
                      background: "none", border: "1px solid rgba(0,255,150,0.3)",
                      color: "#00FF96", padding: "14px", cursor: "pointer",
                      fontSize: 12, fontFamily: "inherit", letterSpacing: "0.15em",
                    }}
                  >
                    {copied ? "✓ GUÍA COPIADA AL PORTAPAPELES" : "⎘ COPIAR GUÍA ANTI-RASTREO"}
                  </button>
                </div>
              )}
            </div>
          </section>
        )}

        {/* HOW IT WORKS */}
        {!searched && (
          <section style={{ padding: "0 24px 60px", maxWidth: 800, margin: "0 auto" }}>
            <div style={{ fontSize: 10, letterSpacing: "0.25em", color: "#4A5568", marginBottom: 24, textAlign: "center" }}>
              ▸ ¿POR QUÉ LOS PRECIOS SUBEN CUANDO BUSCAS?
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
              {[
                { n: "01", t: "Cookies rastrean tus búsquedas", d: "Cada vez que buscas el mismo vuelo, los sitios saben que tienes interés — y suben el precio." },
                { n: "02", t: "Píxeles de retargeting", d: "Plataformas como Facebook e Google venden esa info a las aerolíneas para ajustar precios en tiempo real." },
                { n: "03", t: "La solución: ir a la fuente", d: "Esta herramienta te manda directo a la aerolínea, sin cookies previas que inflen el precio." },
              ].map(c => (
                <div key={c.n} style={{ padding: "20px", border: "1px solid rgba(0,255,150,0.1)", background: "rgba(0,0,0,0.2)" }}>
                  <div style={{ fontSize: 28, color: "rgba(0,255,150,0.2)", fontWeight: "bold", marginBottom: 12, letterSpacing: "0.1em" }}>{c.n}</div>
                  <div style={{ fontSize: 12, color: "#00FF96", marginBottom: 8, letterSpacing: "0.05em" }}>{c.t}</div>
                  <div style={{ fontSize: 11, color: "#4A5568", lineHeight: 1.6 }}>{c.d}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* FOOTER */}
        <footer style={{
          borderTop: "1px solid rgba(0,255,150,0.1)",
          padding: "20px 24px",
          display: "flex", justifyContent: "space-between", alignItems: "center",
          fontSize: 10, color: "#2D3748", letterSpacing: "0.1em",
        }}>
          <span>FLIGHTSPY · MICRO SAAS · SIN RASTREADORES</span>
          <span>VE DIRECTO A LA FUENTE ✦</span>
        </footer>
      </div>
    </div>
  );
}
