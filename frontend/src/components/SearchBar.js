import React, { useState, useEffect } from 'react';
import { useSearch } from '../context/SearchContext';
import { Search, Loader2, Sparkles, TrendingUp } from 'lucide-react';

const SearchBar = ({ onSearch, loading }) => {
    const { searchState } = useSearch();
    const [query, setQuery] = useState('');

    // Sync with context when returning from book details
    useEffect(() => {
        if (searchState.query && searchState.query !== query) {
            setQuery(searchState.query);
        }
    }, [searchState.query]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (query.trim()) {
            onSearch(query.trim());
        }
    };

    const popularSearches = [
        { title: 'Pride and Prejudice', category: 'Classic' },
        { title: 'Harry Potter', category: 'Fantasy' },
        { title: 'Alice in Wonderland', category: 'Adventure' },
        { title: 'Sherlock Holmes', category: 'Mystery' }
    ];

    return (
        <div className="mb-16">
            <form onSubmit={handleSubmit} className="max-w-4xl mx-auto">
                <div className="relative group">
                    {/* Glow effect background */}
                    <div className="absolute inset-0 bg-gradient-to-r from-primary-500/20 via-accent-500/20 to-primary-500/20 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                    {/* Main search container */}
                    <div className="relative glass-dark border border-white/20 rounded-3xl p-2 shadow-2xl">
                        <div className="flex items-center">
                            <div className="pl-6 flex items-center pointer-events-none">
                                <Search
                                    size={28}
                                    className={`transition-all duration-300 ${loading ? 'text-primary-400 animate-pulse' : 'text-slate-400 group-focus-within:text-primary-400'
                                        }`}
                                />
                            </div>

                            <input
                                type="text"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Search for books, authors, or genres..."
                                className="flex-1 px-6 py-6 text-xl bg-transparent text-white placeholder-slate-400 focus:outline-none font-medium"
                                disabled={loading}
                            />

                            <button
                                type="submit"
                                disabled={loading || !query.trim()}
                                className="mr-2 px-8 py-4 bg-gradient-to-r from-primary-500 to-accent-500 text-dark-900 rounded-2xl hover:from-primary-400 hover:to-accent-400 disabled:from-slate-600 disabled:to-slate-700 disabled:text-slate-400 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl font-bold text-lg flex items-center space-x-3 neon-glow"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 size={24} className="animate-spin" />
                                        <span>Searching...</span>
                                    </>
                                ) : (
                                    <>
                                        <Search size={24} />
                                        <span>Search</span>
                                        <Sparkles size={20} className="animate-pulse" />
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Popular searches */}
                <div className="mt-8 flex flex-col items-center space-y-4">
                    <div className="flex items-center space-x-2 text-slate-400">
                        <TrendingUp size={18} className="text-primary-400" />
                        <span className="text-sm font-medium">Trending searches</span>
                    </div>

                    <div className="flex flex-wrap justify-center gap-3">
                        {popularSearches.map((suggestion, index) => (
                            <button
                                key={suggestion.title}
                                onClick={() => {
                                    setQuery(suggestion.title);
                                    onSearch(suggestion.title);
                                }}
                                className="group flex items-center space-x-3 px-5 py-3 glass border border-white/10 rounded-xl text-sm text-slate-300 hover:text-white hover:border-primary-400/50 hover:bg-primary-500/10 transition-all duration-300 shadow-lg hover:shadow-xl animate-fade-in"
                                style={{ animationDelay: `${index * 100}ms` }}
                                disabled={loading}
                            >
                                <span className="font-medium">{suggestion.title}</span>
                                <span className="text-xs text-primary-400 bg-primary-400/20 px-2 py-1 rounded-full">
                                    {suggestion.category}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>
            </form>
        </div>
    );
};

export default SearchBar;