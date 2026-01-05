import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Download, Heart, ExternalLink, Star, BookOpen, ShoppingBag } from 'lucide-react';
import axios from 'axios';

const BookCard = ({ book, onFavoriteChange }) => {
    const [isFavorite, setIsFavorite] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        checkFavoriteStatus();
    }, [book.book_id]);

    const checkFavoriteStatus = async () => {
        try {
            const response = await axios.get(`http://localhost:8000/favorites/check/${book.book_id}`);
            setIsFavorite(response.data.is_favorite);
        } catch (error) {
            console.error('Error checking favorite status:', error);
            setIsFavorite(false);
        }
    };

    const handleDownload = async () => {
        if (book.pdf_url) {
            window.open(book.pdf_url, '_blank');
        }
    };

    const handleBuyClick = (buyLink) => {
        const url = typeof buyLink === 'string' ? buyLink : buyLink.url;
        window.open(url, '_blank');
    };

    const toggleFavorite = async () => {
        setIsLoading(true);
        try {
            if (isFavorite) {
                await axios.delete(`http://localhost:8000/favorites/${book.book_id}`);
                setIsFavorite(false);
            } else {
                await axios.post('http://localhost:8000/favorites', book);
                setIsFavorite(true);
            }
            if (onFavoriteChange) onFavoriteChange();
        } catch (error) {
            console.error('Error toggling favorite:', error);
            alert('Failed to update favorites. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const getBrandIcon = (siteName) => {
        if (siteName.toLowerCase().includes('amazon')) {
            return <ShoppingBag size={16} className="text-accent-400" />;
        } else if (siteName.toLowerCase().includes('barnes')) {
            return <BookOpen size={16} className="text-accent-400" />;
        } else if (siteName.toLowerCase().includes('goodreads')) {
            return <Star size={16} className="text-accent-400" />;
        }
        return <ShoppingBag size={16} className="text-accent-400" />;
    };

    return (
        <div className="group relative animate-fade-in">
            {/* Glow effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-primary-500/10 via-accent-500/10 to-primary-500/10 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

            {/* Main card */}
            <div className="relative glass-dark border border-white/10 rounded-2xl p-6 shadow-2xl hover:shadow-3xl transition-all duration-500 group-hover:border-primary-400/30">
                <div className="flex gap-6">
                    {/* Book Cover */}
                    <div className="relative flex-shrink-0">
                        <div className="relative overflow-hidden rounded-xl">
                            {book.cover_url ? (
                                <img
                                    src={book.cover_url}
                                    alt={book.title}
                                    className="w-32 h-44 object-cover shadow-lg group-hover:scale-105 transition-transform duration-500"
                                    onError={(e) => {
                                        e.target.style.display = 'none';
                                    }}
                                />
                            ) : (
                                <div className="w-32 h-44 bg-gradient-to-br from-slate-700 to-slate-800 rounded-xl flex items-center justify-center shadow-lg">
                                    <BookOpen size={32} className="text-slate-500" />
                                </div>
                            )}

                            {/* Shimmer overlay */}
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out"></div>
                        </div>

                        {/* Favorite Button */}
                        <button
                            onClick={toggleFavorite}
                            disabled={isLoading}
                            className={`absolute -top-2 -right-2 p-2.5 rounded-full shadow-lg backdrop-blur-sm transition-all duration-300 ${isFavorite
                                    ? 'bg-gradient-to-r from-accent-500 to-accent-600 text-white neon-glow'
                                    : 'glass border border-white/20 text-slate-400 hover:text-accent-400 hover:border-accent-400/50'
                                } ${isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:scale-110'}`}
                        >
                            <Heart size={18} className={isFavorite ? 'fill-current' : ''} />
                        </button>
                    </div>

                    {/* Book Info */}
                    <div className="flex-1 min-w-0 flex flex-col">
                        <div className="mb-6">
                            <h3 className="text-2xl font-bold text-white mb-3 line-clamp-2 group-hover:text-primary-300 transition-colors duration-300">
                                <Link
                                    to={`/book/${book.book_id}`}
                                    className="hover:underline decoration-primary-400"
                                >
                                    {book.title}
                                </Link>
                            </h3>
                            <p className="text-slate-400 font-medium text-lg mb-4">by {book.author}</p>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-wrap gap-3 mt-auto">
                            {book.pdf_url && (
                                <button
                                    onClick={handleDownload}
                                    className="group/btn flex items-center space-x-3 px-6 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-dark-900 rounded-xl hover:from-primary-400 hover:to-primary-500 transition-all duration-300 shadow-lg hover:shadow-xl font-semibold neon-glow"
                                >
                                    <Download size={18} className="group-hover/btn:animate-bounce" />
                                    <span>Free PDF</span>
                                </button>
                            )}

                            {book.buy_links && book.buy_links.length > 0 && (
                                <div className="flex flex-wrap gap-3">
                                    {book.buy_links.slice(0, 2).map((buyLink, index) => {
                                        const siteName = typeof buyLink === 'string' ? 'Buy Book' : buyLink.site;
                                        const brandIcon = getBrandIcon(siteName);

                                        return (
                                            <button
                                                key={index}
                                                onClick={() => handleBuyClick(buyLink)}
                                                className="group/btn flex items-center space-x-3 px-6 py-3 glass border border-white/20 text-slate-300 hover:text-white hover:border-accent-400/50 hover:bg-accent-500/10 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl font-semibold"
                                            >
                                                {brandIcon}
                                                <span>{siteName}</span>
                                                <ExternalLink size={14} className="group-hover/btn:translate-x-1 transition-transform duration-300" />
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Status indicators */}
                <div className="absolute top-4 right-4 flex space-x-2">
                    {book.pdf_url && (
                        <div className="px-2 py-1 bg-primary-500/20 border border-primary-400/30 rounded-full text-xs font-medium text-primary-300">
                            Free
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default BookCard;