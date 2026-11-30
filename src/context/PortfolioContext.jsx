import { useCallback, useEffect, useState } from 'react';
import {
	DEFAULT_PORTFOLIO_DATA,
	fetchPortfolioData,
} from '../lib/portfolioService';
import { PortfolioContext } from './portfolioStore';

export function PortfolioProvider({ children }) {
	const [data, setData] = useState(DEFAULT_PORTFOLIO_DATA);
	const [loading, setLoading] = useState(true);
	const [isFallback, setIsFallback] = useState(false);
	const [error, setError] = useState(null);

	const loadPortfolio = useCallback(async ({ includeHidden = false } = {}) => {
		setLoading(true);
		const result = await fetchPortfolioData({ includeHidden });
		setData(result.data);
		setIsFallback(result.isFallback);
		setError(result.error);
		setLoading(false);
		return result;
	}, []);

	useEffect(() => {
		let cancelled = false;
		fetchPortfolioData({ includeHidden: false }).then((result) => {
			if (cancelled) return;
			setData(result.data);
			setIsFallback(result.isFallback);
			setError(result.error);
			setLoading(false);
		});
		return () => {
			cancelled = true;
		};
	}, []);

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
