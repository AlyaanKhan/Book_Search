import React, { useEffect } from 'react';
import axios from 'axios';
import { useSearch } from '../context/SearchContext';
import SearchBar from '../components/SearchBar';
import BookCard from '../components/BookCard';
import { Search, BookOpen, Sparkles, Zap, AlertCircle } from 'lucide-react';

const SearchPage = () => {
    const { searchState, updateSearchResults } = useSearch();
    const { books, query: currentQuery, hasSearched, loading, error } = searchState;

    const handleSearch = async (query) => {
        updateSearchResults({ loading: true, error: '', hasSearched: true, query });

        try {
            const response = await axios.get(`http://localhost:8000/search?book_name=${encodeURIComponent(query)}`);
            updateSearchResults({
                books: response.data,
                loading: false,
                query,
                hasSearched: true
            });
        } catch (err) {
            updateSearchResults({
                error: 'Failed to search books. Please try again.',
                loading: false,
                books: []
            });
            console.error('Search error:', err);
        }
    };

    return (
        <div className="animate-fade-in">
            {/* Hero Section */}
            <div className="text-center mb-16">
                <div className="flex items-center justify-center mb-8">
                    <div className="relative">
                        <div className="absolute inset-0 bg-gradient-to-r from-primary-400 to-accent-500 rounded-full blur-2xl opacity-30 animate-pulse"></div>
                        <BookOpen size={80} className="relative text-primary-400 floating" />
                        <Sparkles size={32} className="absolute -top-4 -right-4 text-accent-400 animate-pulse" />
                        <Zap size={24} className="absolute -bottom-2 -left-2 text-primary-300 animate-bounce" />
                    </div>
                </div>
                <h1 className="text-6xl font-black gradient-text mb-8 font-display leading-tight">
                    Discover Your Next
                    <br />
                    <span className="text-white">Great Read</span>
                </h1>
                <p className="text-slate-400 text-xl max-w-4xl mx-auto leading-relaxed font-medium">
                    Explore millions of books from around the world. Download free public domain classics
                    or find the perfect purchase options from trusted retailers.
                </p>
            </div>

            {/* Search Bar */}
            <SearchBar onSearch={handleSearch} loading={loading} />

            {/* Error Message */}
            {error && (
                <div className="max-w-2xl mx-auto mb-12">
                    <div className="glass-dark border border-accent-400/30 rounded-2xl p-6 animate-slide-up">
                        <div className="flex items-center space-x-4">
                            <div className="p-2 bg-accent-500/20 rounded-full">
                                <AlertCircle size={24} className="text-accent-400" />
                            </div>
                            <div>
                                <h3 className="text-white font-semibold mb-1">Search Error</h3>
                                <p className="text-slate-400">{error}</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Loading State */}
            {loading && (
                <div className="text-center py-20">
                    <div className="relative inline-block">
                        <div className="w-16 h-16 border-4 border-slate-600 border-t-primary-400 rounded-full animate-spin mb-6"></div>
                        <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-t-accent-400 rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-2">Searching the universe of books...</h3>
                    <p className="text-slate-400 text-lg">This may take a few moments</p>
                </div>
            )}

            {/* No Results */}
            {hasSearched && !loading && books.length === 0 && !error && (
                <div className="text-center py-20">
                    <div className="max-w-lg mx-auto">
                        <div className="glass-dark border border-white/10 rounded-3xl p-12 shadow-2xl">
                            <div className="relative mb-8">
                                <Search size={80} className="text-slate-500 mx-auto" />
                                <div className="absolute inset-0 bg-gradient-to-r from-primary-500/20 to-accent-500/20 rounded-full blur-2xl"></div>
                            </div>
                            <h3 className="text-2xl font-bold text-white mb-4">No books found</h3>
                            <p className="text-slate-400 mb-8 leading-relaxed">
                                We couldn't find any books matching "{currentQuery}". Try different keywords or check your spelling.
                            </p>
                            <div className="text-sm text-slate-500 space-y-2">
                                <p className="font-medium text-slate-400 mb-3">Search suggestions:</p>
                                <div className="space-y-1 text-left">
                                    <p>• Try broader terms like "fiction" or "history"</p>
                                    <p>• Search by author name</p>
                                    <p>• Use partial titles</p>
                                    <p>• Check for typos</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Search Results */}
            {books.length > 0 && (
                <div className="space-y-10 animate-slide-up">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-4xl font-bold text-white font-display mb-2">
                                Search Results
                            </h2>
                            <p className="text-slate-400 text-lg">
                                Found {books.length} {books.length === 1 ? 'book' : 'books'} for
                                <span className="text-primary-400 font-medium"> "{currentQuery}"</span>
                            </p>
                        </div>
                        <div className="hidden lg:flex items-center space-x-6 text-sm">
                            <div className="flex items-center space-x-2">
                                <div className="w-3 h-3 bg-primary-400 rounded-full animate-pulse"></div>
                                <span className="text-slate-400">Free PDF available</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <div className="w-3 h-3 bg-accent-400 rounded-full animate-pulse"></div>
                                <span className="text-slate-400">Purchase options</span>
                            </div>
                        </div>
                    </div>

                    <div className="grid gap-8">
                        {books.map((book, index) => (
                            <div
                                key={book.book_id}
                                className="animate-fade-in"
                                style={{ animationDelay: `${index * 100}ms` }}
                            >
                                <BookCard book={book} />
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default SearchPage;