export const SIDEBAR_MENU = {
  SUPERVISOR_LOGISTICO: [
    {
      id: 'principal',
      num: '01',
      label: 'PRINCIPAL',
      items: [
        { icon: 'speedometer2', label: 'Inicio · Resumen Bodega', desc: 'Alertas de stock y entregas del día', to: '/stock' },
      ],
    },
    {
      id: 'operacion',
      num: '02',
      label: 'OPERACIÓN & LOGÍSTICA',
      items: [
        { icon: 'box-arrow-in-down', label: 'Entradas de Proveedores', desc: 'Recepción de mercancía', to: '/stock/entradas' },
        { icon: 'truck', label: 'Gestión de Pedidos', desc: 'Órdenes B2B y clientes', to: '/orders' },
        { icon: 'signpost-2', label: 'Despachos & Rutas por Zona', desc: 'Zonas, picking FEFO y devoluciones', to: '/delivery' },
        { icon: 'cash-coin', label: 'Liquidación de Caja & Recaudos', desc: 'Arqueo de conductor y actas de cierre', to: '/delivery/cobro' },
      ],
    },
    {
      id: 'campo',
      num: '03',
      label: 'CONTROL DE CAMPO',
      items: [
        { icon: 'exclamation-octagon', label: 'Novedades e Incidencias', desc: 'Alertas de conductores en ruta', to: '/delivery/incidencias' },
        { icon: 'qr-code-scan', label: 'Trazabilidad & Recall', desc: 'Genealogía MP→PT y consulta INVIMA', to: '/stock/trazabilidad' },
        { icon: 'file-earmark-text', label: 'Reportes de Bodega', desc: 'Movimientos, filtros y exportación', to: '/stock/alertas' },
      ],
    },
  ],

  SUPERVISOR_PRODUCCION: [
    {
      id: 'principal',
      num: '01',
      label: 'PRINCIPAL',
      items: [
        { icon: 'speedometer2', label: 'Inicio · Tablero de Cocina', desc: 'Tandas WIP y órdenes del día', to: '/cost' },
      ],
    },
    {
      id: 'produccion',
      num: '02',
      label: 'PRODUCCIÓN & RECETAS',
      items: [
        { icon: 'egg-fried', label: 'Catálogo BOM & Simulador', desc: 'Fórmulas, costeo y simulador', to: '/cost/recetas' },
        { icon: 'printer', label: 'Iniciar Tanda (WIP)', desc: 'Descuento FEFO y hoja de ruta', to: '/cost/tandas' },
        { icon: 'check2-square', label: 'Cierre Balance de Masas', desc: 'Alta PT, mermas y cierre de turno', to: '/cost/cierre' },
        { icon: 'check2-circle', label: 'Disponibilidad de Insumos', desc: 'Check automático de stock apto', to: '/cost/insumos' },
        { icon: 'qr-code-scan', label: 'Trazabilidad & Recall', desc: 'Genealogía MP→PT y lotes en planta', to: '/stock/trazabilidad' },
      ],
    },
  ],

  CONTADOR: [
    {
      id: 'principal',
      num: '01',
      label: 'PRINCIPAL',
      items: [
        { icon: 'speedometer2', label: 'Inicio · Resumen Financiero', desc: 'Cartera, inventario, COGS y mermas', to: '/reports' },
      ],
    },
    {
      id: 'auditoria',
      num: '02',
      label: 'CONTABILIDAD & TESORERÍA',
      items: [
        { icon: 'boxes', label: 'Valoración de Inventario', desc: 'Cierre contable y congelación de stock', to: '/reports/inventario' },
        { icon: 'bank', label: 'Conciliación Bancaria y Caja', desc: 'Cruce con extractos bancarios', to: '/reports/pedidos' },
        { icon: 'cash-coin', label: 'Liquidación de Caja & Recaudos', desc: 'Arqueo de efectivo por conductor', to: '/delivery/cobro' },
        { icon: 'graph-up-arrow', label: 'Reportes de Ventas B2B', desc: 'Ingresos y cobros confirmados', to: '/reports/ventas' },
      ],
    },
    {
      id: 'exportacion',
      num: '03',
      label: 'INFORMES & EXCEL',
      items: [
        { icon: 'qr-code-scan', label: 'Trazabilidad & Recall', desc: 'Auditoría lote MP→PT→Cliente', to: '/stock/trazabilidad' },
        { icon: 'file-earmark-excel', label: 'Descarga de Informes', desc: 'Kardex, ventas y mermas DIAN', to: '/reports/exportar' },
      ],
    },
  ],

  ADMINISTRADOR: [
    {
      id: 'principal',
      num: '01',
      label: 'PRINCIPAL',
      items: [
        { icon: 'speedometer2', label: 'Inicio', desc: 'Resumen ejecutivo y estado de planta', to: '/' },
      ],
    },
    {
      id: 'inventario',
      num: '02',
      label: 'INVENTARIO & STOCK',
      items: [
        { icon: 'box-seam', label: 'Inventario & Stock', desc: 'Resumen de alertas de bodega', to: '/stock' },
        { icon: 'box-arrow-in-down', label: 'Entradas de Proveedores', desc: 'Recepción de mercancía', to: '/stock/entradas' },
        { icon: 'qr-code-scan', label: 'Trazabilidad & Recall', desc: 'Genealogía MP→PT y retiro sanitario', to: '/stock/trazabilidad' },
        { icon: 'file-earmark-text', label: 'Reportes de Bodega', desc: 'Movimientos, filtros y exportación', to: '/stock/alertas' },
      ],
    },
    {
      id: 'produccion',
      num: '03',
      label: 'PRODUCCIÓN',
      items: [
        { icon: 'gear', label: 'Recetas & Producción', desc: 'Tablero de cocina WIP y stock', to: '/cost' },
        { icon: 'egg-fried', label: 'Catálogo BOM & Simulador', desc: 'Fórmulas, costeo y simulador', to: '/cost/recetas' },
        { icon: 'printer', label: 'Iniciar Tanda (WIP)', desc: 'Descuento FEFO y hoja de ruta', to: '/cost/tandas' },
        { icon: 'check2-square', label: 'Cierre Balance de Masas', desc: 'Alta PT, mermas y cierre de turno', to: '/cost/cierre' },
      ],
    },
    {
      id: 'logistica',
      num: '04',
      label: 'PEDIDOS & LOGÍSTICA',
      items: [
        { icon: 'list-task', label: 'Pedidos & Entregas', desc: 'Órdenes B2B y clientes', to: '/orders' },
        { icon: 'signpost-2', label: 'Despachos & Rutas por Zona', desc: 'Zonas, picking FEFO y devoluciones', to: '/delivery' },
        { icon: 'cash-coin', label: 'Liquidación de Caja & Recaudos', desc: 'Arqueo de conductor y actas de cierre', to: '/delivery/cobro' },
        { icon: 'exclamation-octagon', label: 'Novedades e Incidencias', desc: 'Alertas de conductores en ruta', to: '/delivery/incidencias' },
      ],
    },
    {
      id: 'analisis',
      num: '05',
      label: 'ANÁLISIS & SISTEMA',
      items: [
        { icon: 'bar-chart-line', label: 'Reportes & Finanzas', desc: 'Resumen financiero', to: '/reports' },
        { icon: 'graph-up-arrow', label: 'Ventas & Conciliación', desc: 'Ingresos y cobros confirmados', to: '/reports/ventas' },
        { icon: 'download', label: 'Descarga de Informes', desc: 'Exportador masivo en CSV', to: '/reports/exportar' },
      ],
    },
    {
      id: 'administracion',
      num: '06',
      label: 'ADMINISTRACIÓN',
      items: [
        { icon: 'people', label: 'Usuarios, RBAC & Auditoría', desc: 'Personal, matriz RBAC y audit logs', to: '/settings' },
        { icon: 'sliders', label: 'Configuración del Sistema', desc: 'Parámetros generales', to: '/settings/config' },
      ],
    },
  ],
};
