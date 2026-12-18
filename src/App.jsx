import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { PortfolioProvider } from './context/PortfolioContext';
import PortfolioHome from './pages/PortfolioHome';
import NotFoundPage from './pages/NotFoundPage';

const ProjectDetailPage = lazy(() => import('./pages/ProjectDetailPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));

export default function App() {
	return (
		<BrowserRouter basename={import.meta.env.BASE_URL}>
			<ToastProvider>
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
							<Route path='*' element={<NotFoundPage />} />
						</Routes>
					</Suspense>
				</PortfolioProvider>
			</ToastProvider>
		</BrowserRouter>
	);
}
