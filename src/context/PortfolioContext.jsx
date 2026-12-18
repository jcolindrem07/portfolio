import { useCallback, useEffect, useRef, useState } from 'react';
import {
	DEFAULT_PORTFOLIO_DATA,
	fetchPortfolioData,
} from '../lib/portfolioService';
import { useLanguage } from '../lang/LanguageContext';
import { useToast } from './toastStore';
import { PortfolioContext } from './portfolioStore';

export function PortfolioProvider({ children }) {
	const { t } = useLanguage();
	const toast = useToast();
	const tRef = useRef(t);

	useEffect(() => {
		tRef.current = t;
	}, [t]);

	const [data, setData] = useState(DEFAULT_PORTFOLIO_DATA);
	const [loading, setLoading] = useState(true);
	const [isFallback, setIsFallback] = useState(false);
	const [error, setError] = useState(null);

	const notifyConnectionFailure = useCallback(
		(err) => {
			if (!err) return;
			const labels = tRef.current?.errors || {};
			toast.error(
				err.message ||
					labels.dbFallback ||
					'Unable to connect to the database. Showing local fallback data.',
				labels.dbTitle || 'Database Connection Error',
			);
		},
		[toast],
	);

	const loadPortfolio = useCallback(
		async ({ includeHidden = false, silentError = false } = {}) => {
			setLoading(true);
			const result = await fetchPortfolioData({ includeHidden });
			setData(result.data);
			setIsFallback(result.isFallback);
			setError(result.error);
			setLoading(false);
			if (result.error && !silentError) {
				notifyConnectionFailure(result.error);
			}
			return result;
		},
		[notifyConnectionFailure],
	);

	useEffect(() => {
		let cancelled = false;
		fetchPortfolioData({ includeHidden: false }).then((result) => {
			if (cancelled) return;
			setData(result.data);
			setIsFallback(result.isFallback);
			setError(result.error);
			setLoading(false);
			if (result.error) {
				notifyConnectionFailure(result.error);
			}
		});
		return () => {
			cancelled = true;
		};
	}, [notifyConnectionFailure]);

	return (
		<PortfolioContext.Provider
			value={{
				...data,
				loading,
				isFallback,
				error,
				refresh: loadPortfolio,
			}}
		>
			{children}
		</PortfolioContext.Provider>
	);
}
