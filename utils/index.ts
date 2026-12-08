import { getCurrentScope, onScopeDispose, shallowRef } from 'vue';
import { useRouter } from 'vitepress/client';
import type { LoadingIndicator, LoadingProps } from 'vp-loading-indicator/types';

/**
 * 近段进度比例
 * @param duration 动画总时长
 * @param elapsed 过了多长时间
 * @returns number
 */
const defaultEstimatedProgress = (duration: number, elapsed: number): number => {
	const completionPercentage = (elapsed / duration) * 100;
	return (2 / Math.PI) * 100 * Math.atan(completionPercentage / 50);
};

const normalizeProgress = (value: number): number =>
	Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 0;

// 初始化进度条实例
type InternalLoadingIndicator = LoadingIndicator & { dispose: () => void };

const createLoadingIndicator = (opts: Partial<LoadingProps>): InternalLoadingIndicator => {
	/**
	 * duration：默认动画总时长 2000ms
	 * throttle：显示 loading 前的最短等待时间，防止短请求闪烁
	 * hideDelay：结束后延迟隐藏 loading（避免瞬间消失）
	 * resetDelay：隐藏后延迟重置进度值
	 */
	const { duration = 2000, throttle = 200, hideDelay = 500, resetDelay = 400 } = opts;

	// 获取进度比例方法
	const getProgress = opts.estimatedProgress || defaultEstimatedProgress;

	// 进度比例
	const progress = shallowRef(0);
	// 是否显示进度条
	const isLoading = shallowRef(false);
	// 是否报错
	const error = shallowRef(false);

	// 是否完成
	let done = false;
	let rafId: number | undefined;

	// 加载进度条之前等待定时器
	let throttleTimeout: ReturnType<typeof setTimeout> | undefined;
	// 隐藏进度条定时器
	let hideTimeout: ReturnType<typeof setTimeout> | undefined;
	// 重制进度定时器
	let resetTimeout: ReturnType<typeof setTimeout> | undefined;

	const clearTimeouts = () => {
		clearTimeout(hideTimeout)
		clearTimeout(resetTimeout)
		hideTimeout = undefined
		resetTimeout = undefined
	};

	const clearStart = () => {
		clearTimeout(throttleTimeout)
		throttleTimeout = undefined
		if (rafId !== undefined) {
			cancelAnimationFrame(rafId)
			rafId = undefined
		}
	}

	// 隐藏进度条
	const hide = (force = false) => {
		const finishHide = () => {
			isLoading.value = false
			resetTimeout = setTimeout(() => {
				progress.value = 0
				resetTimeout = undefined
			}, resetDelay);
			hideTimeout = undefined
		}

		if (force) {
			finishHide()
		} else {
			hideTimeout = setTimeout(finishHide, hideDelay)
		}
	}

	// 结束
	const end = (options: { force?: boolean; error?: boolean } = {}) => {
		progress.value = 100
		done = true
		if (options.error !== undefined) {
			error.value = options.error
		}
		clearStart()
		clearTimeouts()
		hide(options.force)
	}

	// 绘制进度条
	const startProgress = () => {
		done = false

		// 设置开始时间
		let startTime: number

		const step = (time: number) => {
			// 结束绘制
			if (done) return
			// 计算结束时间
			startTime ??= time
			const endTime = time - startTime

			// 计算进度
			progress.value = normalizeProgress(getProgress(duration, endTime))

			// 循环下一帧
			rafId = requestAnimationFrame(step)
		}

		// 启动第一帧
		rafId = requestAnimationFrame(step)
	}

	// 设置进度
	const setIndicator = (at: number, options: { force?: boolean } = {}) => {
		clearStart()
		clearTimeouts()
		done = true

		progress.value = normalizeProgress(at)

		const show = () => {
			isLoading.value = true
			throttleTimeout = undefined
		}

		if (options.force) {
			show()
		} else {
			throttleTimeout = setTimeout(show, throttle)
		}
	}

	// 开始进度条动画
	const start = (options: { force?: boolean } = {}) => {
		clearStart()
		clearTimeouts()

		error.value = false
		progress.value = 0

		const begin = () => {
			isLoading.value = true
			throttleTimeout = undefined
			startProgress()
		}

		if (options.force) {
			begin()
		} else {
			throttleTimeout = setTimeout(begin, throttle)
		}
	}

	let disposeRouterHooks = () => { };

	if (!import.meta.env.SSR) {
		const router = useRouter()
		const previousBeforeRouteChange = router.onBeforeRouteChange;
		const previousAfterRouteChange = router.onAfterRouteChange;
		const beforeRouteChange = (...args: Parameters<NonNullable<typeof router.onBeforeRouteChange>>) => {
			start()
			previousBeforeRouteChange?.(...args)
		};
		const afterRouteChange = (...args: Parameters<NonNullable<typeof router.onAfterRouteChange>>) => {
			end()
			previousAfterRouteChange?.(...args)
		};

		router.onBeforeRouteChange = beforeRouteChange;
		router.onAfterRouteChange = afterRouteChange;
		disposeRouterHooks = () => {
			if (router.onBeforeRouteChange === beforeRouteChange) {
				router.onBeforeRouteChange = previousBeforeRouteChange;
			}
			if (router.onAfterRouteChange === afterRouteChange) {
				router.onAfterRouteChange = previousAfterRouteChange;
			}
		};
	}

	return {
		progress,
		isLoading,
		error,
		start,
		end,
		setIndicator,
		clearStart,
		dispose: () => {
			done = true;
			clearStart();
			clearTimeouts();
			isLoading.value = false;
			progress.value = 0;
			disposeRouterHooks();
		},
	}
}

// 存储唯一实例
let onlyIndicator: InternalLoadingIndicator | null = null;
// 记录当前多少组件使用
let indicatorUseCount: number = 0

export const useLoadingIndicator = (opts: Partial<LoadingProps> = {}): LoadingIndicator => {
	if (import.meta.env.SSR) {
		return createLoadingIndicator(opts);
	}

	if (!onlyIndicator) {
		onlyIndicator = createLoadingIndicator(opts)
	}

	// 判断是否在客户端和是否在组件响应式作用域里
	if (!import.meta.env.SSR && getCurrentScope()) {
		indicatorUseCount++;

		onScopeDispose(() => {
			indicatorUseCount--;

			if (indicatorUseCount === 0) {
				onlyIndicator?.dispose();
				onlyIndicator = null
			}
		})
	}

	return onlyIndicator!
}