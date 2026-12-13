# Waymark — Tu Atlas Personal de Viajes

Clon de diseño limpio (clean-room) con marca y código 100% originales inspirado en la funcionalidad completa (Free + Premium) de **been**, preparado para su futura publicación en **Google Play Store** mediante **Capacitor**.

## Matriz funcional (`been` → `Waymark`)

| Funcionalidad | Tier en `been` | En `Waymark` |
|---|---|---|
| Mapa mundial 2D interactivo (zoom/pan) | Free | ✅ `WorldMap2D` (`d3-geo` Natural Earth + `world-atlas`) |
| Conteo ONU (193) vs todos los territorios | Free | ✅ Toggle en Ajustes |
| Territorios en disputa | Pro | ✅ Toggle (`Kosovo`, `Taiwán`, `Palestina`, `Sáhara Occidental`, etc.) |
| Estados: Visitado, Vivido, Escala, Deseado | Free / Pro | ✅ 4 estados con colores personalizables |
| Globo terráqueo 3D interactivo | Pro | ✅ `Globe3D` (`geoOrthographic` Canvas con auto-rotación) |
| Regiones / estados / provincias | Pro | ✅ 14 países (España, EE. UU., Francia, Alemania, Italia, Reino Unido, Portugal, Suiza, Canadá, Japón, México, Argentina, Brasil, Australia) |
| Registro de ciudades + pines en mapa | Pro | ✅ ~100 ciudades base + creación de ciudades personalizadas |
| Registro de aeropuertos (IATA) + pines | Pro | ✅ ~60 aeropuertos internacionales + aeropuertos personalizados |
| Notas privadas, años de visita, nº de viajes y valoración | Pro | ✅ En `CountrySheet` y vista `Diario` |
| Lista de deseos (Wishlist) | Pro | ✅ Países, regiones, ciudades y aeropuertos |
| Línea de tiempo y reproducción animada en el mapa | Pro | ✅ Slider cronológico + botón *Reproducir* |
| Pasaporte digital, % mundial, continentes e insignias | Free / Pro | ✅ Vista `Pasaporte` |
| Tarjetas PNG compartibles de alta resolución | Pro | ✅ Generador Canvas (`1080×1350`) + Web Share API |
| Múltiples perfiles locales | Pro | ✅ Crear, cambiar y eliminar perfiles independientes |
| Paletas de mapa y modo claro/oscuro/sistema | Free / Pro | ✅ 5 paletas editoriales + Español / Inglés |
| Copia de seguridad JSON (exportar/importar) | Free / Pro | ✅ 100% offline-first en `localStorage` |

## Desarrollo local

```bash
cd waymark
npm install
npm run dev
```

## Compilar y publicar en Google Play Store (Android / Capacitor)

1. Instala el paquete Android de Capacitor (requiere Android Studio / JDK 17+):
   ```bash
   npm install @capacitor/android
   npm run build
   npx cap add android
   npx cap sync android
   npx cap open android
   ```
2. En **Android Studio**:
   - Verifica `applicationId`: `app.waymark.travel` (en `capacitor.config.ts` y `android/app/build.gradle`).
   - Genera iconos adaptativos y splash screen con `@capacitor/assets`.
   - Crea tu **Upload Keystore** y ejecuta **Build → Generate Signed Bundle / APK → Android App Bundle (.aab)**.
3. **Monetización (Waymark Pro)**:
   - Conecta `settings.isProUnlocked` y los flags de `src/config/features.ts` a **Google Play Billing** o **RevenueCat** (`waymark_pro`).
4. **Google Play Console**:
   - Sube el `.aab` a prueba interna/cerrada.
   - Publica la política de privacidad (Waymark almacena datos localmente en el dispositivo).
   - Añade capturas de pantalla del mapa 2D, globo 3D, pasaporte y regiones.
