import React from 'react';
import AppIcon from './AppIcon';

export function ModuleError({
  onReload,
  title = 'Error de conexión con el servidor',
  detail = 'No fue posible cargar este módulo. El muelle no puede quedar bloqueado: recarga e inténtalo de nuevo.',
}) {
  return (
    <div className="flex items-center justify-center min-h-[52vh] px-4">
      <div className="max-w-md w-full bg-mm-surface rounded-xl border border-rose-200 p-8 text-center">
        <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center text-2xl">
          <AppIcon name="hdd-network" aria-hidden="true" />
        </div>
        <h2 className="text-lg font-bold text-mm-text">{title}</h2>
        <p className="text-sm text-mm-text-muted mt-2">{detail}</p>
        <button
          type="button"
          onClick={onReload}
          className="mt-6 inline-flex items-center gap-2 bg-mm-primary hover:bg-mm-primary-hover text-white px-5 py-2.5 rounded-lg text-sm font-bold transition-colors btn-press"
        >
          <AppIcon name="arrow-clockwise" aria-hidden="true" />
          Recargar Módulo
        </button>
      </div>
    </div>
  );
}

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
  }

  handleReload = () => {
    this.setState({ hasError: false });
    if (typeof this.props.onReload === 'function') {
      this.props.onReload();
    }
  };

  render() {
    if (this.state.hasError) {
      return <ModuleError onReload={this.handleReload} />;
    }

    return this.props.children;
  }
}
