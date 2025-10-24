'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  if (status === 'loading') {
    return (
      <div className="text-center">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
      </div>
    );
  }

  if (status === 'unauthenticated' || session?.user?.role !== 'admin') {
    // You can redirect or show an access denied message
    // router.push('/'); // Uncomment to redirect
    return (
      <div className="alert alert-danger text-center" role="alert">
        <h4 className="alert-heading">Acceso Denegado</h4>
        <p>No tienes los permisos necesarios para ver esta página.</p>
        <hr />
        <p className="mb-0">
          <Link href="/" className="alert-link">Volver al inicio</Link>
        </p>
      </div>
    );
  }

  // Admin view
  return (
    <div>
      <header className="p-4 rounded-3 mb-4" style={{ backgroundColor: 'var(--header-bg)', color: 'var(--text-color)' }}>
        <h1>Dashboard de Administrador</h1>
        <p className="lead" style={{ color: 'var(--secondary-color)' }}>Bienvenido, {session.user.name}.</p>
      </header>

      <div className="row">
        <div className="col-md-6 col-lg-4 mb-3">
          <div className="card h-100" style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--card-border)', color: 'var(--text-color)' }}>
            <div className="card-body">
              <h5 className="card-title" style={{ color: 'var(--text-color)' }}>Gestión de Productos</h5>
              <p className="card-text" style={{ color: 'var(--secondary-color)' }}>Añadir, editar o eliminar productos del menú.</p>
            </div>
          </div>
        </div>
        <div className="col-md-6 col-lg-4 mb-3">
          <div className="card h-100" style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--card-border)', color: 'var(--text-color)' }}>
            <div className="card-body">
              <h5 className="card-title" style={{ color: 'var(--text-color)' }}>Gestión de Productos</h5>
              <p className="card-text" style={{ color: 'var(--secondary-color)' }}>Añadir, editar o eliminar productos del menú.</p>
              <Link href="/dashboard/products" className="btn btn-primary">
                Gestionar Menú
              </Link>
            </div>
          </div>
        </div>
        <div className="col-md-6 col-lg-4 mb-3">
          <div className="card h-100" style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--card-border)', color: 'var(--text-color)' }}>
            <div className="card-body">
              <h5 className="card-title" style={{ color: 'var(--text-color)' }}>Gestión de Categorías</h5>
              <p className="card-text" style={{ color: 'var(--secondary-color)' }}>Añadir, editar o eliminar categorías de productos.</p>
              <Link href="/dashboard/categories" className="btn btn-primary">
                Gestionar Categorías
              </Link>
            </div>
          </div>
        </div>
        <div className="col-md-6 col-lg-4 mb-3">
          <div className="card h-100" style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--card-border)', color: 'var(--text-color)' }}>
            <div className="card-body">
              <h5 className="card-title" style={{ color: 'var(--text-color)' }}>Gestión de Usuarios</h5>
              <p className="card-text" style={{ color: 'var(--secondary-color)' }}>Ver y administrar cuentas de clientes y receptores.</p>
              <Link href="/dashboard/users" className="btn btn-primary">
                Gestionar Usuarios
              </Link>
            </div>
          </div>
        </div>
        <div className="col-md-6 col-lg-4 mb-3">
          <div className="card h-100" style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--card-border)', color: 'var(--text-color)' }}>
            <div className="card-body">
              <h5 className="card-title" style={{ color: 'var(--text-color)' }}>Reportes de Ventas</h5>
              <p className="card-text" style={{ color: 'var(--secondary-color)' }}>Visualizar métricas y reportes de ventas.</p>
              <Link href="/dashboard/reports" className="btn btn-primary">
                Ver Reportes
              </Link>
            </div>
          </div>
        </div>
        <div className="col-md-6 col-lg-4 mb-3">
          <div className="card h-100" style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--card-border)', color: 'var(--text-color)' }}>
            <div className="card-body">
              <h5 className="card-title" style={{ color: 'var(--text-color)' }}>Inventario Diario</h5>
              <p className="card-text" style={{ color: 'var(--secondary-color)' }}>Gestionar el stock diario de productos y variantes.</p>
              <Link href="/dashboard/inventory" className="btn btn-primary">
                Gestionar Inventario
              </Link>
            </div>
          </div>
        </div>
        <div className="col-md-6 col-lg-4 mb-3">
          <div className="card h-100" style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--card-border)', color: 'var(--text-color)' }}>
            <div className="card-body">
              <h5 className="card-title" style={{ color: 'var(--text-color)' }}>Gestionar Plantillas de Grupos</h5>
              <p className="card-text" style={{ color: 'var(--secondary-color)' }}>Crear y editar plantillas para personalizaciones reusables.</p>
              <Link href="/dashboard/templates" className="btn btn-primary">
                Gestionar Plantillas
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
