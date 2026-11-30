function Navbar() {
  return (
    <header className="navbar">
      <div className="container navbar-content">
        <a href="#inicio" className="logo">
          NEXUS<span>PLAY</span>
        </a>

        <ul className="nav-links">
          <li><a href="#inicio" className="active">Início</a></li>
          <li><a href="#catalogo">Catálogo</a></li>
          <li><a href="#lancamentos">Lançamentos</a></li>
          <li><a href="#ofertas">Ofertas</a></li>
        </ul>

        <div className="nav-actions">
          <input
            type="text"
            className="search-box"
            placeholder="Buscar jogos..."
            readOnly
          />
          <button className="btn btn-primary">Entrar</button>
        </div>
      </div>
    </header>
  );
}

function HeroBanner({ game }) {
  return (
    <section className="container">
      <div className="hero">
        <span className="hero-badge">{game.badge}</span>
        <h1>{game.title}</h1>
        <p>{game.description}</p>
        <div className="hero-buttons">
          <button className="btn btn-primary">
            Ver Detalhes • {game.price}
          </button>
          <button className="btn btn-outline">+ Lista de Desejos</button>
        </div>
      </div>
    </section>
  );
}

function CategoryBar({ categories }) {
  return (
    <div className="container">
      <div className="categories">
        {categories.map((category, index) => (
          <span
            key={category}
            className={`category-pill ${index === 0 ? "active" : ""}`}
          >
            {category}
          </span>
        ))}
      </div>
    </div>
  );
}

function GameCard({ game }) {
  return (
    <article className="game-card">
      <div
        className="game-cover"
        style={{ background: game.coverGradient }}
      >
        <div className="cover-top">
          <span className="tag-badge">{game.tag}</span>
          <span className="rating-badge">★ {game.rating}</span>
        </div>
        <div className="cover-title-art">{game.title}</div>
      </div>

      <div className="game-info">
        <div>
          <div className="game-meta">{game.genre}</div>
          <h3 className="game-title">{game.title}</h3>
          <div className="platforms">
            {game.platforms.map((platform) => (
              <span key={platform} className="platform-chip">
                {platform}
              </span>
            ))}
          </div>
        </div>

        <div className="game-footer">
          <span className={`price ${game.isFree ? "free" : ""}`}>
            {game.price}
          </span>
          <button className="btn btn-outline">Detalhes</button>
        </div>
      </div>
    </article>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-content">
        <div className="logo">
          NEXUS<span>PLAY</span>
        </div>
        <p>Projeto Acadêmico • Catálogo de Jogos Virtuais com React</p>
        <span>© 2026 NexusPlay</span>
      </div>
    </footer>
  );
}

function App() {
  return (
    <div>
      <Navbar />

      <main>
        <HeroBanner game={FEATURED_GAME} />
        <CategoryBar categories={CATEGORIES} />

        <section id="catalogo" className="container">
          <div className="section-header">
            <h2>Catálogo em Destaque</h2>
            <span>Exibindo {GAMES_CATALOG.length} títulos</span>
          </div>

          <div className="games-grid">
            {GAMES_CATALOG.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);