import React from 'react';
import AppIcon from '../components/AppIcon';
import { useLocation } from 'react-router-dom';
import { hasModuleAccess } from '../constants/roles';
import UsersManager from '../components/UsersManager';
import CompanyProfile from '../components/CompanyProfile';

export default function Settings({ user }) {
  const role = user?.role || 'ADMINISTRADOR';
  const canAccess = hasModuleAccess(role, 'administration');
  const location = useLocation();

  // Control de registro y roles + Control de vistas: verifica que sea Administrador y muestra el gestor de usuarios o los datos de la empresa
  if (!canAccess) {
    return (
      <div className="flex items-center justify-center h-full bg-mm-bg">
        <div className="text-center">
          <div className="text-5xl mb-4 text-mm-text-muted"><AppIcon name="lock-fill" size={44} aria-hidden="true" /></div>
          <h2 className="text-xl font-bold text-mm-text">Acceso Denegado</h2>
          <p className="text-sm text-mm-text-muted mt-2">No tienes permisos para acceder a Configuración</p>
          <p className="text-xs text-mm-text-muted mt-4">Rol: {user?.role_label}</p>
        </div>
      </div>
    );
  }

  const isConfig = location.pathname === '/settings/config';
  return isConfig ? <CompanyProfile /> : <UsersManager currentUser={user} />;
}