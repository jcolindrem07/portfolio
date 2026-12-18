import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { ToastContext } from './toastStore';

const TYPE_STYLES = {
	success: {
		border: 'border-accent',
		iconBg: 'bg-accent text-bg',
		Icon: CheckCircle2,
	},
	error: {
		border: 'border-red-500/70',
		iconBg: 'bg-red-600 text-white',
		Icon: AlertCircle,
	},
	info: {
		border: 'border-border',
		iconBg: 'bg-accent text-bg',
		Icon: Info,
	},
};

export function ToastProvider({ children }) {
	const [toasts, setToasts] = useState([]);
	const timersRef = useRef(new Map());

	const dismissToast = useCallback((id) => {
		const timer = timersRef.current.get(id);
		if (timer) {
			clearTimeout(timer);
			timersRef.current.delete(id);
		}
		setToasts((prev) => prev.filter((item) => item.id !== id));
	}, []);

	const showToast = useCallback(
		({ type = 'info', title = '', message = '', duration } = {}) => {
			const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
			const effectiveDuration =
				duration ?? (type === 'error' ? 8000 : 4500);

			setToasts((prev) => [
				...prev.slice(-4),
				{ id, type, title, message },
			]);

			if (effectiveDuration > 0) {
				const timer = setTimeout(() => {
					dismissToast(id);
				}, effectiveDuration);
				timersRef.current.set(id, timer);
			}
			return id;
		},
		[dismissToast],
	);

	useEffect(() => {
		const timers = timersRef.current;
		return () => {
			timers.forEach((timer) => clearTimeout(timer));
			timers.clear();
		};
	}, []);

	const value = useMemo(
		() => ({
			showToast,
			dismissToast,
			success: (message, title = '') =>
				showToast({ type: 'success', title, message }),
			error: (message, title = '') =>
				showToast({ type: 'error', title, message }),
			info: (message, title = '') =>
				showToast({ type: 'info', title, message }),
		}),
		[showToast, dismissToast],
	);

	return (
		<ToastContext.Provider value={value}>
			{children}
			{toasts.length > 0 && (
				<div
					aria-live='polite'
					className='pointer-events-none fixed bottom-4 right-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5'
				>
					{toasts.map((item) => {
						const style =
							TYPE_STYLES[item.type] || TYPE_STYLES.info;
						const Icon = style.Icon;
						return (
							<div
								key={item.id}
								role='status'
								className={`pointer-events-auto flex items-start gap-3 rounded-2xl border ${style.border} bg-surface p-4 text-text shadow-2xl transition-all`}
							>
								<div
									className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${style.iconBg}`}
								>
									<Icon size={15} />
								</div>
								<div className='min-w-0 flex-1'>
									{item.title && (
										<p className='text-xs font-bold uppercase tracking-wider'>
											{item.title}
										</p>
									)}
									<p className='break-words text-sm text-text-muted'>
										{item.message}
									</p>
								</div>
								<button
									type='button'
									onClick={() => dismissToast(item.id)}
									aria-label='Close notification'
									className='shrink-0 rounded-full p-1 text-text-muted transition hover:bg-bg hover:text-text'
								>
									<X size={15} />
								</button>
							</div>
						);
					})}
				</div>
			)}
		</ToastContext.Provider>
	);
}
