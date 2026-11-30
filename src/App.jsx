import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { PortfolioProvider } from './context/PortfolioContext';
import PortfolioHome from './pages/PortfolioHome';

const ProjectDetailPage = lazy(() => import('./pages/ProjectDetailPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));

export default function App() {
	return (
		<BrowserRouter basename={import.meta.env.BASE_URL}>
			<PortfolioProvider>
				<Suspense
					fallback={
						<div className='min-h-screen bg-bg text-text' />
					}
				>
					<Routes>
						<Route path='/' element={<PortfolioHome />} />
						<Route
							path='/projects/:id'
							element={<ProjectDetailPage />}
						/>
						<Route path='/admin' element={<AdminPage />} />
						<Route path='*' element={<Navigate to='/' replace />} />
					</Routes>
				</Suspense>
			</PortfolioProvider>
		</BrowserRouter>
	);
}
