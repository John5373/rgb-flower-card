# RGB Flower Card

A custom Lovelace card for Home Assistant that shows a flower-shaped color dot picker for controlling RGB and RGBW lights.

## Features

- Flower-shaped color wheel with concentric rings of color dots
- Mathematically correct color wheel — hues aligned across all rings
- Brightness slider (or white channel slider for RGBW lights)
- Multi-entity support — toggle lights on/off with glowing selector buttons
- White/Color mode toggle for RGBW lights
- Tapping the center white dot toggles White/Color mode
- Entity glow matches the currently selected color
- Tapping the light icon opens the native HA more-info dialog

## Installation via HACS

1. Open HACS in Home Assistant
2. Go to **Frontend**
3. Click the three-dot menu → **Custom repositories**
4. Add your repository URL with category **Lovelace**
5. Click **Install**
6. Reload your browser

## Manual Installation

1. Copy `rgb-flower-card.js` to `config/www/rgb-flower-card.js`
2. In Home Assistant, go to **Settings → Dashboards → Resources**
3. Add `/local/rgb-flower-card.js` as a **JavaScript module**
4. Reload your browser

## Configuration

```yaml
type: custom:rgb-flower-card
entities:
  - entity: light.living_room_rgb
    name: Living Room
  - entity: light.bedroom_rgb
    name: Bedroom
  - entity: light.kitchen_rgb
    name: Kitchen
rgbw: false
```

### Options

| Option     | Type    | Default | Description                                    |
|------------|---------|---------|------------------------------------------------|
| `entities` | list    | required | List of light entities to control             |
| `rgbw`     | boolean | `false` | Enable White channel slider and toggle button |

### Entity options

Each entity can be a plain entity ID string or an object:

```yaml
entities:
  - light.simple_entity          # shorthand
  - entity: light.full_example   # full form
    name: My Light               # optional display name
```

## Usage

- **Tap a color dot** — sends that color to all active lights
- **Brightness slider** — adjusts brightness of active lights
- **Entity buttons** — tap to toggle which lights receive commands; glow matches current color
- **White / Color button** (RGBW only) — switches slider between color brightness and white channel
- **Center white dot** — also toggles White/Color mode
- **Light bulb icon** — opens the native HA more-info dialog for the first active entity
