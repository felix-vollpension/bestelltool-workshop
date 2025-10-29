# Fonts

## LabilGroteskVollpension-Medium.woff

**Wichtig:** Die Datei `LabilGroteskVollpension-Medium.woff` ist aktuell eine Dummy-Datei.

### So fügst du die echte Font hinzu:

1. Besorge die echte `LabilGroteskVollpension-Medium.woff` Datei
2. Ersetze die Dummy-Datei in diesem Ordner:
   ```
   frontend/public/fonts/LabilGroteskVollpension-Medium.woff
   ```
3. Der Dev-Server (Vite) lädt die Font automatisch neu

### Bereits konfiguriert:

✅ `@font-face` in `src/index.css`  
✅ Tailwind Config in `tailwind.config.js`  
✅ Font wird automatisch für die gesamte App verwendet

### Zusätzliche Font-Varianten hinzufügen:

Wenn du weitere Varianten (Bold, Light, etc.) brauchst:

1. Füge die `.woff` Dateien in diesen Ordner
2. Ergänze `@font-face` Regeln in `src/index.css`:

```css
@font-face {
  font-family: "Labil Grotesk Vollpension";
  src: url("/fonts/LabilGroteskVollpension-Bold.woff") format("woff");
  font-weight: 700;
  font-style: normal;
  font-display: swap;
}
```

3. Nutze sie mit Tailwind: `font-bold`, `font-light`, etc.
