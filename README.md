# DataTicket - Frontend Web

<div align="center">

[![ULPGC](https://img.shields.io/badge/ULPGC-TFG%202025--2026-004B97)](https://www.ulpgc.es/)
[![Angular](https://img.shields.io/badge/Frontend-Angular%2021-DD0031?logo=angular)](https://angular.dev/)
[![Docker](https://img.shields.io/badge/Docker-Supported-2496ED?logo=docker)](https://www.docker.com/)
[![CI](https://github.com/raulss1/Web-TFG/actions/workflows/ci.yml/badge.svg)](https://github.com/raulss1/Web-TFG/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**DataTicket** es una plataforma integral para la digitalización y auditoría de gastos, combinando el procesamiento de lenguaje natural y visión artificial (LayoutLMv3) para la extracción automática de datos a partir de tickets y facturas.

</div>

---

## Trabajo de Fin de Grado (TFG)

Este repositorio contiene el código fuente del siguiente **Trabajo de Fin de Grado (TFG)**:

> **Sistema de digitalización y gestión automatizada de tickets mediante Inteligencia Artificial**

| | |
|---|---|
| **Universidad** | [Universidad de Las Palmas de Gran Canaria (ULPGC)](https://www.ulpgc.es/) |
| **Titulación** | Grado en Ingeniería Informática |
| **Escuela** | Escuela de Ingeniería Informática (EII) |
| **Curso académico** | 2025–2026 |

### Autor

| Nombre | GitHub |
|------|--------|
| Raúl Sánchez | https://github.com/raulss1 |

### Tutores

| Nombre |
|------|
| Nelson Monzón López |
| Ilie Cordero |

---

Plataforma web avanzada diseñada para la digitalización, auditoría y gestión automatizada de tickets de gastos. Este repositorio contiene el cliente SPA (*Single Page Application*) que sirve de interfaz principal para los usuarios y supervisores, ofreciendo herramientas de control financiero, visualización analítica e importación/exportación de datos contables.

## Descripción General

**DataTicket Web** actúa como el centro operativo y de control de la plataforma. La interfaz ha sido diseñada priorizando la experiencia de usuario (UX) en la gestión de flujos administrativos complejos, permitiendo centralizar la contabilidad eliminando el soporte en papel físico.

### Demostración del Ecosistema

[![Ver demostración en YouTube](https://img.youtube.com/vi/plQ6flOj2bA/maxresdefault.jpg)](https://www.youtube.com/watch?v=plQ6flOj2bA)

- **Responsabilidades del Cliente:**
  - **Carga e Intercepción:** Módulo de arrastre (*drag-and-drop*) para imágenes de comprobantes (JPG, PNG, WEBP).
  - **Validación Asistida:** Formulario reactivo bidireccional que renderiza los datos extraídos por la IA (Empresa, CIF, Base Imponible, Impuestos, Total) para su verificación manual antes de la persistencia.
  - **Panel de Control Analítico:** *Dashboard* dinámico basado en componentes gráficos para la segmentación geométrica y temporal del gasto de los equipos.
- **Flujos de Entrada/Salida:**
  - **Entradas:** Archivos multimedia de comprobantes de pago, formularios de creación de grupos y solicitudes de privilegios de rol.
  - **Salidas:** Reportes consolidados exportables en formatos estructurados (.xlsx), gráficos interactivos interconectados e historial transaccional auditable.
- **Casos de Uso Principales:**
  - **Empleados:** Gestión ágil de gastos individuales pendientes de justificar.
  - **Supervisores:** Administración de grupos de trabajo, monitorización de presupuestos del equipo y validación final de gastos delegados.

## Requisitos de Instalación

Para asegurar un entorno de desarrollo o ejecución óptimo, se requieren las siguientes especificaciones:

- **Hardware:**
  - **Memoria RAM:** Mínimo 4GB (8GB recomendados para compilación fluida).
  - **Procesador:** Dual-core 2.0 GHz o superior.
- **Software y Versiones Estables:**
  - **Node.js:** v18.0.0 o superior (Recomendado v20+).
  - **Angular CLI:** v21.1.4
  - **Gestor de Paquetes:** npm (v11.8.0 o superior).
  - **Navegadores Soportados:** Versiones modernas de Google Chrome, Mozilla Firefox, Safari y Microsoft Edge.

## Estructura del Repositorio

```text
FrontendWeb/
├── tickets-app/                 # Directorio raíz del proyecto Angular
│   ├── src/                     # Código fuente de la aplicación
│   │   ├── app/                 # Lógica modular del sistema
│   │   │   ├── Components/      # Componentes de UI reutilizables (Sidebar, Navbar, Modales)
│   │   │   ├── Pages/           # Vistas principales de la SPA (Login, Dashboard, Historial)
│   │   │   ├── Services/        # Capa de servicios (Conexión HTTP e Interceptores JWT)
│   │   │   ├── Guards/          # Protectores de rutas por ciclo de autenticación y roles
│   │   │   ├── Models/          # Interfaces TypeScript y tipado fuerte del dominio
│   │   │   └── app.routes.ts    # Enrutamiento estático y carga perezosa (*lazy loading*)
│   │   ├── assets/              # Recursos multimedia estáticos (Iconos, Logotipos)
│   │   ├── index.html           # Punto de entrada HTML5
│   │   └── main.ts              # Script de arranque y arranque de la aplicación
│   ├── angular.json             # Configuración del espacio de trabajo de Angular
│   ├── package.json             # Manifiesto de dependencias y scripts de automatización
│   └── tsconfig.json            # Directrices del compilador TypeScript
└── README.md                    # Documentación del proyecto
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
    # o alternativamente
    ng serve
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

## Licencia

Este proyecto se distribuye bajo la licencia [MIT](LICENSE).
