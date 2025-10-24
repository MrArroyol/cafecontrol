"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { useCart } from '@/app/context/CartContext';
import Cart from '@/app/components/Cart';
import { useTheme } from '@/app/context/ThemeContext'; // Import useTheme

export default function Navbar() {
  const { data: session, status } = useSession();
  const { cartCount } = useCart();
  const { theme, toggleTheme } = useTheme(); // Get theme and toggleTheme
  const isLoading = status === 'loading';
  const [showCartModal, setShowCartModal] = useState(false);

  const toggleCartModal = () => setShowCartModal(!showCartModal);

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-light shadow-sm">
      <div className="container">
        <Link href="/" className="navbar-brand">
          CaféControl
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto">
            {isLoading ? (
              <li className="nav-item">
                <span className="nav-link">Cargando...</span>
              </li>
            ) : session ? (
              <li className="nav-item dropdown">
                <a
                  className="nav-link dropdown-toggle"
                  href="#"
                  id="navbarDropdown"
                  role="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  {session.user.name}
                </a>
                <ul className="dropdown-menu dropdown-menu-end" aria-labelledby="navbarDropdown">
                  <li><Link href="/dashboard" className="dropdown-item">Dashboard</Link></li>
                  <li><Link href="/my-orders" className="dropdown-item">Mis Pedidos</Link></li>
                  <li><hr className="dropdown-divider" /></li>
                  <li>
                    <button className="dropdown-item" onClick={() => signOut({ callbackUrl: '/' })}>
                      Cerrar Sesión
                    </button>
                  </li>
                </ul>
              </li>
            ) : (
              <>
                <li className="nav-item">
                  <Link href="/login" className="nav-link">
                    Iniciar Sesión
                  </Link>
                </li>
                <li className="nav-item">
                  <Link href="/register" className="btn btn-primary ms-2">
                    Registrarse
                  </Link>
                </li>
              </>
            )}
            <li className="nav-item ms-lg-3">
              <button className="btn btn-outline-secondary" onClick={toggleTheme} aria-label="Toggle theme">
                {theme === 'light' ? (
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-moon-fill" viewBox="0 0 16 16">
                    <path d="M6 .278a.768.768 0 0 0-.08.897 6.785 6.785 0 0 1 .879 4.532c-.779.914-1.812 1.44-2.09 1.67A6.785 6.785 0 0 1 0 8a7 7 0 1 0 15.555-3.843 6.5 6.5 0 0 1-4.532.879A.768.768 0 0 0 10.732 1h.254A7 7 0 0 0 5.995.636 6.5 6.5 0 0 1 6 .278z"/>
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-sun-fill" viewBox="0 0 16 16">
                    <path d="M8 .5a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-1 0V1a.5.5 0 0 1 .5-.5zM3.732 3.732a.5.5 0 0 1 .707 0l1.414 1.414a.5.5 0 0 1-.707.707L3.732 4.439a.5.5 0 0 1 0-.707zM2 8a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 0 1h-2A.5.5 0 0 1 2 8zm9.5 0a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 0 1h-2a.5.5 0 0 1-.5-.5zm-1.414 5.268a.5.5 0 0 1 0-.707l1.414-1.414a.5.5 0 0 1 .707.707l-1.414 1.414a.5.5 0 0 1-.707 0zM8 10.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM12.268 12.268a.5.5 0 0 1-.707 0l-1.414-1.414a.5.5 0 0 1 .707-.707l1.414 1.414a.5.5 0 0 1 0 .707zM3 12.5a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1 0-1h2a.5.5 0 0 1 .5.5zM8 15a.5.5 0 0 1 .5-.5v-2a.5.5 0 0 1 0-1h-2a.5.5 0 0 1 0 1h2a.5.5 0 0 1 .5.5z"/>
                  </svg>
                )}
              </button>
            </li>
            <li className="nav-item ms-lg-3">
              <button className="btn btn-outline-primary position-relative" onClick={toggleCartModal}>
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="bi bi-cart" viewBox="0 0 16 16">
                  <path d="M0 1.5A.5.5 0 0 1 .5 1H2a.5.5 0 0 1 .485.379L2.89 3H14.5a.5.5 0 0 1 .491.592l-1.5 8A.5.5 0 0 1 13 12H4a.5.5 0 0 1-.491-.408L2.01 3.607 1.61 2H.5a.5.5 0 0 1-.5-.5zM3.102 4l1.313 7h8.17l1.313-7H3.102zM5 12a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm-7 1a1 1 0 1 1 0 2 1 1 0 0 1 0-2zm7 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2z"/>
                </svg>
                {cartCount > 0 && (
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                    {cartCount}
                    <span className="visually-hidden">items in cart</span>
                  </span>
                )}
              </button>
            </li>
          </ul>
        </div>
      </div>
      <Cart show={showCartModal} handleClose={toggleCartModal} />
    </nav>
  );
}