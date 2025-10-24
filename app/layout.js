import 'bootstrap/dist/css/bootstrap.min.css';
import '@/app/styles/theme.css'; // Import global theme styles

import AuthProvider from '@/app/components/AuthProvider';
import Navbar from '@/app/components/Navbar';
import { CartProvider } from '@/app/context/CartContext';
import { ThemeProvider } from '@/app/context/ThemeContext'; // Import ThemeProvider
import BootstrapClient from './components/BootstrapClient';

export const metadata = {
  title: 'CaféControl',
  description: 'Sistema de pedidos para cafetería',
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        <ThemeProvider> {/* Wrap the entire app with ThemeProvider */}
          <AuthProvider>
            <CartProvider>
              <Navbar />
              <main className="container mt-4">
                {children}
              </main>
            </CartProvider>
          </AuthProvider>
        </ThemeProvider>
        <BootstrapClient />
      </body>
    </html>
  );
}
