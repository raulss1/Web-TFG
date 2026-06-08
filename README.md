# Tickets App - Frontend de Gestión de Gastos

Plataforma web diseñada para la digitalización y gestión automatizada de tickets de gastos. Utiliza tecnologías modernas de frontend para facilitar la extracción de datos de comprobantes físicos, permitiendo un control financiero eficiente tanto a nivel individual como empresarial.

## Descripción General

**Tickets App** es una solución integral para el manejo de facturas y tickets. El sistema permite a los usuarios centralizar sus gastos en un solo lugar, eliminando la necesidad de conservar papeles físicos y reduciendo el error humano en la contabilidad.

*   **¿Qué hace?**: Permite la carga de imágenes de tickets, visualiza la información extraída (empresa, CIF, importe total, base imponible, IGIC/IVA, fecha), gestiona un historial de transacciones y permite la administración de grupos de trabajo.
*   **Entradas**:
    *   Imágenes de tickets (JPG, PNG).
    *   Datos de perfil de usuario.
    *   Solicitudes de roles (Supervisor/Admin).
*   **Salidas**:
    *   Dashboard interactivo con gráficas de consumo.
    *   Historial detallado de tickets procesados.
    *   Reportes exportables en formato Excel (.xlsx).
*   **Casos de uso**: 
    *   Empleados que necesitan justificar gastos de empresa.
    *   Administradores que supervisan los gastos de un equipo.
    *   Usuarios particulares que desean llevar un registro de sus finanzas.

## Requisitos para Instalación y Funcionamiento

Para ejecutar este proyecto de manera local o en producción, se deben cumplir los siguientes requisitos:

### Hardware
*   **Memoria RAM**: Mínimo 4GB (8GB recomendados para un flujo de desarrollo fluido).
*   **Procesador**: Dual-core o superior.

### Software y Versiones Estables
*   **Node.js**: v18.0.0 o superior (recomendado v20+).
*   **Angular CLI**: v21.1.4 (según configuración del proyecto).
*   **Navegador**: Chrome, Firefox, Safari o Edge en versiones actualizadas.
*   **Gestor de paquetes**: npm (v11.8.0 o superior).

## Estructura del Repositorio

La organización del código sigue el estándar de una aplicación Angular moderna, separando la lógica de negocio de la interfaz de usuario:

```text
FrontendWeb/
├── tickets-app/                 # Directorio principal de la aplicación
│   ├── src/                     # Código fuente del proyecto
│   │   ├── app/                 # Lógica de la aplicación
│   │   │   ├── Components/      # Componentes reutilizables (Header, Menu)
│   │   │   ├── Pages/           # Vistas principales (Login, Dashboard, History)
│   │   │   ├── Services/        # Comunicación con la API e Interceptores JWT
│   │   │   ├── Guards/          # Protecciones de rutas (AuthGuard)
│   │   │   ├── Models/          # Definición de interfaces y tipos
│   │   │   └── app.routes.ts    # Configuración de navegación
│   │   ├── assets/              # Recursos estáticos (Imágenes, Iconos)
│   │   ├── index.html           # Punto de entrada HTML
│   │   └── main.ts              # Punto de entrada de la aplicación
│   ├── angular.json             # Configuración del workspace de Angular
│   ├── package.json             # Dependencias y scripts de ejecución
│   └── tsconfig.json            # Configuración de TypeScript
└── README.md                    # Documentación del proyecto (este archivo)
```

## Guía de Instalación y Despliegue (Deploy)

### Configuración Local
1.  Clonar el repositorio.
2.  Navegar a la carpeta del proyecto:
    ```bash
    cd tickets-app
    ```
3.  Instalar las dependencias necesarias:
    ```bash
    npm install
    ```
4.  Iniciar el servidor de desarrollo:
    ```bash
    npm start
    ```
5.  Acceder a la aplicación en `http://localhost:4200/`.

### Despliegue en Producción
Para generar una versión optimizada del proyecto para producción:

1.  Ejecutar el comando de compilación:
    ```bash
    npm run build
    ```
2.  Los archivos resultantes se encontrarán en la carpeta `dist/`.
3.  Desplegar el contenido de la carpeta `dist/` en su servicio de hosting preferido (Vercel, Netlify, Firebase Hosting, Nginx, etc.).
