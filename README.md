# NEXUS 180 — Bot de Trading Inteligente

## Estructura del proyecto
```
nexus180-deploy/
├── api/
│   ├── claude.js      ← Proxy Claude API (oculta tu key)
│   └── binance.js     ← Proxy Binance (resuelve CORS)
├── src/
│   ├── main.jsx       ← Entry point de React
│   └── App.jsx        ← App principal
├── public/
│   └── icon.svg
├── index.html
├── package.json
├── vite.config.js
├── vercel.json
└── .env.example
```

---

## Despliegue en Vercel (GRATIS) — 5 minutos

### Paso 1 — Subir a GitHub
1. Crea una cuenta en github.com
2. Crea un repositorio nuevo llamado `nexus180`
3. Sube todos estos archivos

### Paso 2 — Conectar con Vercel
1. Ve a vercel.com → Sign up con GitHub
2. Clic en "New Project"
3. Selecciona tu repositorio `nexus180`
4. Clic en Deploy

### Paso 3 — Agregar variables de entorno
En Vercel → tu proyecto → Settings → Environment Variables:

| Variable | Valor |
|----------|-------|
| `ANTHROPIC_API_KEY` | Tu key de console.anthropic.com |

### Paso 4 — Listo
Vercel te da una URL como: `nexus180.vercel.app`
Comparte ese link con quien quieras — funciona en cualquier teléfono.

---

## Desarrollo local

```bash
# Instalar dependencias
npm install

# Crear variables de entorno
cp .env.example .env.local
# Edita .env.local y pon tu ANTHROPIC_API_KEY

# Correr en local
npm run dev
# Abre http://localhost:5173
```

---

## Variables de entorno requeridas

| Variable | Dónde obtenerla |
|----------|-----------------|
| `ANTHROPIC_API_KEY` | console.anthropic.com → API Keys |

---

## Cómo funciona la arquitectura

```
Teléfono del usuario
      ↓
  Vercel (frontend React)
      ↓
  api/claude.js    → Anthropic API (análisis IA)
  api/binance.js   → Binance API (precios y órdenes)
```

Los proxies en `/api/` resuelven:
- ✅ CORS (Binance no permite llamadas directas desde navegador)
- ✅ Seguridad (la API key de Claude nunca se expone al usuario)

---

## Pendiente para producción completa
- [ ] Base de datos de usuarios (Supabase o PlanetScale)
- [ ] Autenticación real (Clerk o Auth0)
- [ ] Pagos (Stripe)
- [ ] Notificaciones push (OneSignal)
