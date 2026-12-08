<script lang='ts' setup>
import { computed } from 'vue';
import { useLoadingIndicator } from '../utils';

import type { LoadingProps } from 'vp-loading-indicator/types';

const {
	throttle = 200,
	duration = 2000,
	hideDelay = 500,
	resetDelay = 400,
	height = 3,
	color = 'repeating-linear-gradient(to right,#00dc82 0%,#34cdfe 50%,#0047e1 100%)',
	errorColor = 'repeating-linear-gradient(to right,#f87171 0%,#ef4444 100%)',
	ariaLabel = 'Page loading',
	estimatedProgress,
} = defineProps<LoadingProps>();

const { progress, isLoading, error } = useLoadingIndicator({
	duration,
	throttle,
	hideDelay,
	resetDelay,
	estimatedProgress,
});

const defaultGradient = 'repeating-linear-gradient(to right,#00dc82 0%,#34cdfe 50%,#0047e1 100%)';
const barBackground = computed(() => (error.value ? errorColor : typeof color === 'string' ? color : defaultGradient));
</script>

<template>
	<div role="progressbar" :aria-label="ariaLabel" :aria-valuemin="0" :aria-valuemax="100"
		:aria-valuenow="isLoading ? Math.round(progress) : undefined" :aria-hidden="!isLoading" :style="{
			position: 'fixed',
			top: 0,
			right: 0,
			left: 0,
			pointerEvents: 'none',
			width: 'auto',
			height: `${height}px`,
			opacity: isLoading ? 1 : 0,
			background: barBackground,
			backgroundSize: `${progress > 0 ? (100 / progress) * 100 : 0}% auto`,
			transform: `scaleX(${progress}%)`,
			transformOrigin: 'left',
			transition: 'transform 0.1s, height 0.4s, opacity 0.4s',
			zIndex: 999999,
		}" />
</template>
