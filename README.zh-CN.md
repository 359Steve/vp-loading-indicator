# vp-loading-indicator

一个基于 Vue 3 的轻量级 VitePress 页面切换加载进度条。

## 环境要求

- Node.js 18 或更高版本
- Vue 3.5 或更高版本
- VitePress 1.x

## 安装

```sh
npm install vp-loading-indicator
```

## 在 VitePress 主题中使用

将组件放入自定义主题布局，使其能够监听 VitePress 路由切换：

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

开始路由切换时进度条显示，新页面加载完成后结束。主题中只需添加一个进度条实例。

## 组件选项

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `throttle` | `number` | `200` | 显示前的等待时间（毫秒），避免短操作闪烁。 |
| `duration` | `number` | `2000` | 估算进度曲线的持续时间。 |
| `hideDelay` | `number` | `500` | 完成后延迟隐藏的时间（毫秒）。 |
| `resetDelay` | `number` | `400` | 隐藏后重置进度的延迟（毫秒）。 |
| `height` | `number` | `3` | 进度条高度（像素）。 |
| `color` | `string \| boolean` | 绿蓝渐变 | CSS 背景值；设为 `false` 使用默认渐变。 |
| `errorColor` | `string` | 红色渐变 | 以错误结束时使用的 CSS 背景值。 |
| `ariaLabel` | `string` | `"Page loading"` | 进度条的无障碍标签。 |
| `estimatedProgress` | `(duration, elapsed) => number` | 内置曲线 | 返回 `0` 到 `100` 之间的进度百分比。 |

## 手动控制

可在 Vue setup 作用域中使用 `useLoadingIndicator` 控制同一个进度条：

```ts
import { useLoadingIndicator } from 'vp-loading-indicator'

const { start, setIndicator, end } = useLoadingIndicator()

start({ force: true })       // 立即显示，跳过 throttle。
setIndicator(60, { force: true })
end({ error: true, force: true })
```

`end({ force: true })` 会立即隐藏。调用 `start()` 会清除之前的错误状态。

## 许可证

MIT