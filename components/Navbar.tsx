"use client";

import { useState } from "react";

interface NavbarProps {
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
}

export function Navbar({ searchQuery, onSearchChange }: NavbarProps) {
  const [localSearch, setLocalSearch] = useState("");
  const isControlled =
    searchQuery !== undefined && onSearchChange !== undefined;
  const inputValue = isControlled ? searchQuery : localSearch;

  const handleInputChange = (value: string) => {
    if (isControlled) {
      onSearchChange(value);
      return;
    }
    setLocalSearch(value);
  };

  return (
    <header className="navbar">
      <div className="container navbar-content">
        <a href="#inicio" className="logo">
          NEXUS<span>PLAY</span>
        </a>

        <ul className="nav-links">
          <li>
            <a href="#inicio" className="active">
              Início
            </a>
          </li>
          <li>
            <a href="#catalogo">Catálogo</a>
          </li>
          <li>
            <a href="#lancamentos">Lançamentos</a>
          </li>
          <li>
            <a href="#ofertas">Ofertas</a>
          </li>
        </ul>

        <div className="nav-actions">
          <input
            type="text"
            className="search-box"
            placeholder="Buscar jogos..."
            value={inputValue}
            onChange={(e) => handleInputChange(e.target.value)}
            aria-label="Buscar jogos"
          />
          <button type="button" className="btn btn-primary">
            Entrar
          </button>
        </div>
      </div>
    </header>
  );
}
