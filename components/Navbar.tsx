import Link from "next/link";

export function Navbar() {
  return (
    <header className="navbar">
      <div className="container navbar-content">
        <Link href="/" className="logo">
          NEXUS<span>PLAY</span>
        </Link>

        <ul className="nav-links">
          <li>
            <Link href="/">
              Início
            </Link>
            <li>
              <Link href="/buscar">
                Buscar
              </Link>
            </li>
            <li>
              <Link href="/gerenciar">
                Gerenciar
              </Link>
            </li>
          </li>
        </ul>

        <div className="nav-actions">
          <form action="/buscar" method="GET">
            <input
              type="text"
              name="q"
              className="search-box"
              placeholder="Buscar jogos..."
              aria-label="Buscar jogos"
            />
          </form>
          <Link href="/login" className="btn btn-primary">
            Entrar
          </Link>
        </div>
      </div>
    </header>
  );
}