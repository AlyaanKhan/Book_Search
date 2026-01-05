import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { SearchProvider } from './context/SearchContext';
import Header from './components/Header';
import SearchPage from './pages/SearchPage';
import BookDetails from './pages/BookDetails';
import FavoritesPage from './pages/FavoritesPage';

function App() {
    return (
        <SearchProvider>
            <Router>
                <div className="min-h-screen bg-gradient-to-br from-slate-925 via-dark-900 to-slate-875 font-body relative overflow-hidden">
                    {/* Background decorative elements */}
                    <div className="absolute inset-0 overflow-hidden pointer-events-none">
                        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-500/10 rounded-full blur-3xl animate-float"></div>
                        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-accent-500/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }}></div>
                        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-primary-400/5 rounded-full blur-3xl animate-float" style={{ animationDelay: '4s' }}></div>
                    </div>

                    {/* Gradient mesh overlay */}
                    <div className="absolute inset-0 bg-mesh-gradient opacity-50 pointer-events-none"></div>

                    <Header />
                    <main className="container mx-auto px-4 py-8 relative z-10">
                        <Routes>
                            <Route path="/" element={<SearchPage />} />
                            <Route path="/book/:id" element={<BookDetails />} />
                            <Route path="/favorites" element={<FavoritesPage />} />
                        </Routes>
                    </main>
                </div>
            </Router>
        </SearchProvider>
    );
}

export default App;