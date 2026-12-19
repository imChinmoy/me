# Rive Assets Specification (`public/rive/`)

The portfolio lazy-loads Rive through `src/components/rive/RiveSlot.tsx` and automatically falls back to crisp SVG/CSS animations until `.riv` files are placed here.

Drop your exported `.riv` files into this folder using the exact names below:

| File | Artboard | State Machine | Input (type) | Values / Meaning |
| --- | --- | --- | --- | --- |
| `askmybot-avatar.riv` | `BotAvatar` | `BotState` | `mode` (number) | `0` = idle, `1` = thinking, `2` = talking |
| `theme-toggle.riv` | `ThemeSwitch` | `ThemeState` | `isDark` (boolean) | `false` = sun/cream, `true` = moon/dark |
| `status-badge.riv` | `StatusDot` | `PulseState` | `active` (boolean) | `true` = subtle idle loop |
| `typing-indicator.riv` | `TypingDots` | `TypingState` | `isTyping` (boolean) | `true` = 3-dot wave loop |

## Notes
- Keep each artboard small (square or 2.5:1 for typing dots), transparent background, vector-only so it scales cleanly on retina screens.
- Use the portfolio palette (`#FF5E3A` orange, `#C8F135` lime, `#141413` ink, `#E6DEC8` cream, `#1F9D55` / `#3CCB7F` status green).
- Offscreen playback pauses automatically via `IntersectionObserver`, and `prefers-reduced-motion` always renders the static fallback.
