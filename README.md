# vp-loading-indicator

[简体中文](./README.zh-CN.md)

A lightweight page-transition loading indicator for VitePress, built with Vue 3.

## Requirements

- Node.js 18 or newer
- Vue 3.5 or newer
- VitePress 1.x

## Install

```sh
npm install vp-loading-indicator
```

## Use in a VitePress theme

Add the indicator to your custom theme layout so it can observe VitePress route
changes:

```ts
// .vitepress/theme/index.ts
import { h } from 'vue'
import DefaultTheme from 'vitepress/theme'
import VPLoadingIndicator from 'vp-loading-indicator'

export default {
  extends: DefaultTheme,
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'layout-top': () => h(VPLoadingIndicator),
    })
  },
}
```

The component starts when a route change begins and completes when the new page
has loaded. Use one indicator instance in the theme.

## Component options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `throttle` | `number` | `200` | Delay in milliseconds before showing the bar. |
| `duration` | `number` | `2000` | Duration used by the estimated progress curve. |
| `hideDelay` | `number` | `500` | Delay in milliseconds before hiding after completion. |
| `resetDelay` | `number` | `400` | Delay before resetting progress after hiding. |
| `height` | `number` | `3` | Bar height in pixels. |
| `color` | `string \| boolean` | green-blue gradient | CSS background value; `false` uses the default gradient. |
| `errorColor` | `string` | red gradient | CSS background value used when the operation ends with an error. |
| `ariaLabel` | `string` | `"Page loading"` | Accessible label for the progress bar. |
| `estimatedProgress` | `(duration, elapsed) => number` | built-in curve | Return a progress percentage from `0` to `100`. |

## Programmatic control

`useLoadingIndicator` exposes the same shared indicator state for use inside a
Vue setup scope:

```ts
import { useLoadingIndicator } from 'vp-loading-indicator'

const { start, setIndicator, end } = useLoadingIndicator()

start({ force: true })       // Skip the display throttle.
setIndicator(60, { force: true })
end({ error: true, force: true })
```

`end({ force: true })` hides immediately. Calling `start()` clears the previous
error state.

## License

MIT
