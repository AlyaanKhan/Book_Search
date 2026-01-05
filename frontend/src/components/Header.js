import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Heart, Search, Sparkles, Zap } from 'lucide-react';

const Header = () => {
    const location = useLocation();

    const isActive = (path) => location.pathname === path;

    return (
        <header className="relative">
            {/* Glass morphism header */}
            <div className="glass-dark border-b border-white/10 backdrop-blur-xl">
                <div className="container mx-auto px-6 py-6">
                    <div className="flex items-center justify-between">
                        {/* Logo and Brand */}
                        <Link to="/" className="flex items-center space-x-4 group">
                            <div className="relative">
                                <div className="absolute inset-0 bg-gradient-to-r from-primary-400 to-accent-500 rounded-2xl blur-lg opacity-75 group-hover:opacity-100 transition-opacity duration-300"></div>
                                <div className="relative bg-gradient-to-r from-primary-500 to-accent-500 p-3 rounded-2xl neon-glow">
                                    <BookOpen size={28} className="text-dark-900" />
                                </div>
                                <Sparkles size={16} className="absolute -top-2 -right-2 text-primary-300 animate-pulse" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-black gradient-text group-hover:scale-105 transition-transform duration-300 font-display">
                                    ReadHub
                                </h1>
                                <div className="flex items-center space-x-2 mt-1">
                                    <Zap size={12} className="text-primary-400" />
                                    <p className="text-slate-400 text-sm font-medium tracking-wide">
                                        Discover • Collect • Explore
                                    </p>
                                </div>
                            </div>
                        </Link>

                        {/* Navigation */}
                        <nav className="flex items-center space-x-2">
                            <Link
                                to="/"
                                className={`group flex items-center space-x-3 px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${isActive('/')
                                        ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-dark-900 shadow-lg neon-glow'
                                        : 'text-slate-300 hover:text-white hover:bg-white/10 glass'
                                    }`}
                            >
                                <Search size={20} className={isActive('/') ? 'text-dark-900' : 'text-primary-400 group-hover:text-primary-300'} />
                                <span>Search</span>
                            </Link>

                            <Link
                                to="/favorites"
                                className={`group flex items-center space-x-3 px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${isActive('/favorites')
                                        ? 'bg-gradient-to-r from-accent-500 to-accent-600 text-white shadow-lg neon-glow'
                                        : 'text-slate-300 hover:text-white hover:bg-white/10 glass'
                                    }`}
                            >
                                <Heart size={20} className={`${isActive('/favorites') ? 'text-white fill-current' : 'text-accent-400 group-hover:text-accent-300'}`} />
                                <span>Favorites</span>
                            </Link>
                        </nav>
                    </div>
                </div>
            </div>

            {/* Subtle glow line */}
            <div className="h-px bg-gradient-to-r from-transparent via-primary-500/50 to-transparent"></div>
        </header>
    );
};

export default Header;