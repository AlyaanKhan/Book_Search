import React, { useState, useEffect } from 'react';
import axios from 'axios';
import BookCard from '../components/BookCard';
import { Heart, BookOpen, Sparkles, AlertCircle } from 'lucide-react';

const FavoritesPage = () => {
    const [favorites, setFavorites] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchFavorites();
    }, []);

    const fetchFavorites = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await axios.get('http://localhost:8000/favorites');
            setFavorites(response.data);
        } catch (err) {
            console.error('Favorites error:', err);
            if (err.response?.status === 404) {
                setError('Favorites service not available. Please make sure the backend server is running.');
            } else {
                setError('Failed to load favorites. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleFavoriteChange = () => {
        fetchFavorites(); // Refresh the list when a favorite is removed
    };

    if (loading) {
        return (
            <div className="animate-fade-in">
                <div className="text-center py-20">
                    <div className="relative inline-block">
                        <div className="w-16 h-16 border-4 border-slate-600 border-t-accent-400 rounded-full animate-spin mb-6"></div>
                        <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-t-primary-400 rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-2">Loading your favorites...</h3>
                    <p className="text-slate-400">Gathering your book collection</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="animate-fade-in">
                <div className="text-center py-20">
                    <div className="max-w-2xl mx-auto">
                        <div className="glass-dark border border-accent-400/30 rounded-3xl p-12">
                            <AlertCircle size={64} className="text-accent-400 mx-auto mb-6" />
                            <h3 className="text-2xl font-bold text-white mb-4">Unable to Load Favorites</h3>
                            <p className="text-slate-400 mb-8">{error}</p>
                            <button
                                onClick={fetchFavorites}
                                className="px-8 py-4 bg-gradient-to-r from-accent-500 to-accent-600 text-white rounded-xl hover:from-accent-400 hover:to-accent-500 transition-all duration-300 font-semibold neon-glow"
                            >
                                Try Again
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="animate-fade-in">
            {/* Header */}
            <div className="text-center mb-16">
                <div className="flex items-center justify-center mb-8">
                    <div className="relative">
                        <div className="absolute inset-0 bg-gradient-to-r from-accent-400 to-primary-500 rounded-full blur-2xl opacity-30 animate-pulse"></div>
                        <Heart size={80} className="relative text-accent-400 fill-current floating" />
                        <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-r from-primary-500 to-accent-500 rounded-full flex items-center justify-center neon-glow">
                            <span className="text-dark-900 text-sm font-bold">{favorites.length}</span>
                        </div>
                        <Sparkles size={24} className="absolute -bottom-2 -left-2 text-primary-300 animate-pulse" />
                    </div>
                </div>
                <h1 className="text-6xl font-black gradient-text mb-8 font-display leading-tight">
                    Your Favorite
                    <br />
                    <span className="text-white">Books</span>
                </h1>
                <p className="text-slate-400 text-xl max-w-3xl mx-auto leading-relaxed font-medium">
                    Your personal collection of books you love and want to remember.
                    Build your digital library of literary treasures.
                </p>
            </div>

            {/* Favorites List */}
            {favorites.length === 0 ? (
                <div className="text-center py-20">
                    <div className="max-w-2xl mx-auto">
                        <div className="glass-dark border border-white/10 rounded-3xl p-16 shadow-2xl">
                            <div className="relative mb-8">
                                <BookOpen size={80} className="text-slate-500 mx-auto" />
                                <div className="absolute inset-0 bg-gradient-to-r from-primary-500/20 to-accent-500/20 rounded-full blur-2xl"></div>
                            </div>
                            <h3 className="text-3xl font-bold text-white mb-6">No favorites yet</h3>
                            <p className="text-slate-400 mb-8 text-lg leading-relaxed">
                                Start exploring books and add them to your favorites by clicking the heart icon.
                                Build your personal library of must-read books.
                            </p>
                            <a
                                href="/"
                                className="inline-flex items-center space-x-3 px-8 py-4 bg-gradient-to-r from-primary-500 to-accent-500 text-dark-900 rounded-xl hover:from-primary-400 hover:to-accent-400 transition-all duration-300 shadow-lg hover:shadow-xl font-bold text-lg neon-glow"
                            >
                                <Sparkles size={24} />
                                <span>Start Exploring</span>
                            </a>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="space-y-10">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-4xl font-bold text-white font-display mb-2">
                                Your Collection
                            </h2>
                            <p className="text-slate-400 text-lg">
                                {favorites.length} {favorites.length === 1 ? 'book' : 'books'} in your personal library
                            </p>
                        </div>

                        {/* Collection Stats */}
                        <div className="hidden lg:flex items-center space-x-6">
                            <div className="text-center">
                                <div className="text-2xl font-bold text-primary-400">{favorites.length}</div>
                                <div className="text-sm text-slate-500">Books</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-accent-400">
                                    {favorites.filter(book => book.pdf_url).length}
                                </div>
                                <div className="text-sm text-slate-500">Free PDFs</div>
                            </div>
                        </div>
                    </div>

                    <div className="grid gap-8">
                        {favorites.map((book, index) => (
                            <div
                                key={book.book_id}
                                className="animate-fade-in"
                                style={{ animationDelay: `${index * 100}ms` }}
                            >
                                <BookCard
                                    book={book}
                                    onFavoriteChange={handleFavoriteChange}
                                />
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default FavoritesPage;