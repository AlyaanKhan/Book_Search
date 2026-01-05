import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Download, Heart, ExternalLink, Star, BookOpen, ShoppingBag, Sparkles, Info } from 'lucide-react';
import axios from 'axios';

const BookDetails = () => {
    const { id } = useParams();
    const [book, setBook] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isFavorite, setIsFavorite] = useState(false);
    const [isLoadingFavorite, setIsLoadingFavorite] = useState(false);

    useEffect(() => {
        fetchBookDetails();
        checkFavoriteStatus();
    }, [id]);

    const fetchBookDetails = async () => {
        setLoading(true);
        try {
            // For now, we'll use the search API to get book details
            // In a real app, you'd have a dedicated book details endpoint
            const response = await axios.get(`https://openlibrary.org/works/${id}.json`);
            const bookData = response.data;

            // Get additional details
            const coverResponse = await axios.get(`https://openlibrary.org/works/${id}/editions.json`);
            const editions = coverResponse.data.entries || [];

            let coverUrl = null;
            let isbn = null;

            // Find cover from editions
            for (const edition of editions) {
                if (edition.covers && edition.covers.length > 0) {
                    coverUrl = `https://covers.openlibrary.org/b/id/${edition.covers[0]}-L.jpg`;
                    break;
                }
                if (edition.isbn_13 && edition.isbn_13.length > 0) {
                    isbn = edition.isbn_13[0];
                }
            }

            const processedBook = {
                book_id: id,
                title: bookData.title || 'Unknown Title',
                author: bookData.authors ? bookData.authors.map(a => a.name || 'Unknown Author').join(', ') : 'Unknown Author',
                description: bookData.description ? (typeof bookData.description === 'string' ? bookData.description : bookData.description.value) : 'No description available.',
                cover_url: coverUrl,
                subjects: bookData.subjects || [],
                first_publish_date: bookData.first_publish_date,
                isbn: isbn,
                pdf_url: `https://archive.org/details/${id}`,
                buy_links: [
                    { site: "Amazon", url: `https://www.amazon.com/s?k=${encodeURIComponent(bookData.title || '')}` },
                    { site: "Barnes & Noble", url: `https://www.barnesandnoble.com/s/${encodeURIComponent(bookData.title || '')}` },
                    { site: "Goodreads", url: `https://www.goodreads.com/search?q=${encodeURIComponent(bookData.title || '')}` }
                ]
            };

            setBook(processedBook);
        } catch (err) {
            console.error('Error fetching book details:', err);
            setError('Failed to load book details');
        } finally {
            setLoading(false);
        }
    };

    const checkFavoriteStatus = async () => {
        try {
            const response = await axios.get(`http://localhost:8000/favorites/check/${id}`);
            setIsFavorite(response.data.is_favorite);
        } catch (error) {
            console.error('Error checking favorite status:', error);
        }
    };

    const toggleFavorite = async () => {
        if (!book) return;

        setIsLoadingFavorite(true);
        try {
            if (isFavorite) {
                await axios.delete(`http://localhost:8000/favorites/${id}`);
                setIsFavorite(false);
            } else {
                await axios.post('http://localhost:8000/favorites', book);
                setIsFavorite(true);
            }
        } catch (error) {
            console.error('Error toggling favorite:', error);
            alert('Failed to update favorites. Please try again.');
        } finally {
            setIsLoadingFavorite(false);
        }
    };

    const handleDownload = async () => {
        try {
            const response = await axios.get(`http://localhost:8000/download?book_id=${id}`);
            if (response.data.pdf_url) {
                window.open(response.data.pdf_url, '_blank');
            } else {
                alert('PDF not available for this book');
            }
        } catch (err) {
            alert('Failed to get download link');
        }
    };

    const handleBuyClick = (buyLink) => {
        window.open(buyLink.url, '_blank');
    };

    const getBrandIcon = (siteName) => {
        if (siteName.toLowerCase().includes('amazon')) {
            return <ShoppingBag size={20} className="text-accent-400" />;
        } else if (siteName.toLowerCase().includes('barnes')) {
            return <BookOpen size={20} className="text-accent-400" />;
        } else if (siteName.toLowerCase().includes('goodreads')) {
            return <Star size={20} className="text-accent-400" />;
        }
        return <ShoppingBag size={20} className="text-accent-400" />;
    };

    if (loading) {
        return (
            <div className="animate-fade-in">
                <Link to="/" className="inline-flex items-center space-x-2 text-slate-400 hover:text-primary-400 transition-colors mb-8 group">
                    <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                    <span>Back to Search</span>
                </Link>

                <div className="text-center py-20">
                    <div className="relative inline-block">
                        <div className="w-16 h-16 border-4 border-slate-600 border-t-primary-400 rounded-full animate-spin mb-6"></div>
                        <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-t-accent-400 rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-2">Loading book details...</h3>
                    <p className="text-slate-400">Fetching information from the library</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="animate-fade-in">
                <Link to="/" className="inline-flex items-center space-x-2 text-slate-400 hover:text-primary-400 transition-colors mb-8 group">
                    <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                    <span>Back to Search</span>
                </Link>

                <div className="text-center py-20">
                    <div className="glass-dark border border-accent-400/30 rounded-3xl p-12 max-w-lg mx-auto">
                        <Info size={64} className="text-accent-400 mx-auto mb-6" />
                        <h3 className="text-2xl font-bold text-white mb-4">Book Not Found</h3>
                        <p className="text-slate-400 mb-8">{error}</p>
                        <Link
                            to="/"
                            className="inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-primary-500 to-accent-500 text-dark-900 rounded-xl hover:from-primary-400 hover:to-accent-400 transition-all duration-300 font-semibold neon-glow"
                        >
                            <ArrowLeft size={20} />
                            <span>Back to Search</span>
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="animate-fade-in">
            {/* Back Button */}
            <Link to="/" className="inline-flex items-center space-x-2 text-slate-400 hover:text-primary-400 transition-colors mb-8 group">
                <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                <span>Back to Search</span>
            </Link>

            {/* Main Content */}
            <div className="relative">
                {/* Glow effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-primary-500/10 via-accent-500/10 to-primary-500/10 rounded-3xl blur-2xl opacity-50"></div>

                {/* Book Details Card */}
                <div className="relative glass-dark border border-white/10 rounded-3xl p-8 shadow-2xl">
                    <div className="grid lg:grid-cols-3 gap-8">
                        {/* Book Cover */}
                        <div className="lg:col-span-1">
                            <div className="relative group">
                                <div className="absolute inset-0 bg-gradient-to-r from-primary-400/20 to-accent-500/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                                {book?.cover_url ? (
                                    <img
                                        src={book.cover_url}
                                        alt={book.title}
                                        className="relative w-full max-w-sm mx-auto h-auto object-cover rounded-2xl shadow-2xl group-hover:scale-105 transition-transform duration-500"
                                        onError={(e) => {
                                            e.target.style.display = 'none';
                                        }}
                                    />
                                ) : (
                                    <div className="relative w-full max-w-sm mx-auto h-96 bg-gradient-to-br from-slate-700 to-slate-800 rounded-2xl flex items-center justify-center shadow-2xl">
                                        <BookOpen size={64} className="text-slate-500" />
                                    </div>
                                )}

                                {/* Favorite Button */}
                                <button
                                    onClick={toggleFavorite}
                                    disabled={isLoadingFavorite}
                                    className={`absolute top-4 right-4 p-3 rounded-full shadow-lg backdrop-blur-sm transition-all duration-300 ${isFavorite
                                            ? 'bg-gradient-to-r from-accent-500 to-accent-600 text-white neon-glow'
                                            : 'glass border border-white/20 text-slate-400 hover:text-accent-400 hover:border-accent-400/50'
                                        } ${isLoadingFavorite ? 'opacity-50 cursor-not-allowed' : 'hover:scale-110'}`}
                                >
                                    <Heart size={24} className={isFavorite ? 'fill-current' : ''} />
                                </button>
                            </div>
                        </div>

                        {/* Book Information */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Title and Author */}
                            <div>
                                <h1 className="text-4xl font-black text-white mb-4 font-display leading-tight">
                                    {book?.title}
                                </h1>
                                <p className="text-2xl text-slate-400 font-medium mb-6">
                                    by {book?.author}
                                </p>

                                {/* Metadata */}
                                <div className="flex flex-wrap gap-4 mb-6">
                                    {book?.first_publish_date && (
                                        <div className="px-3 py-1 bg-primary-500/20 border border-primary-400/30 rounded-full text-sm font-medium text-primary-300">
                                            Published {book.first_publish_date}
                                        </div>
                                    )}
                                    {book?.isbn && (
                                        <div className="px-3 py-1 bg-accent-500/20 border border-accent-400/30 rounded-full text-sm font-medium text-accent-300">
                                            ISBN: {book.isbn}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Description */}
                            {book?.description && (
                                <div className="space-y-3">
                                    <h3 className="text-xl font-bold text-white flex items-center space-x-2">
                                        <Sparkles size={20} className="text-primary-400" />
                                        <span>Description</span>
                                    </h3>
                                    <p className="text-slate-300 leading-relaxed text-lg">
                                        {book.description.length > 500
                                            ? `${book.description.substring(0, 500)}...`
                                            : book.description
                                        }
                                    </p>
                                </div>
                            )}

                            {/* Subjects/Tags */}
                            {book?.subjects && book.subjects.length > 0 && (
                                <div className="space-y-3">
                                    <h3 className="text-xl font-bold text-white">Subjects</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {book.subjects.slice(0, 8).map((subject, index) => (
                                            <span
                                                key={index}
                                                className="px-3 py-1 glass border border-white/20 rounded-full text-sm text-slate-300"
                                            >
                                                {subject}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Action Buttons */}
                            <div className="flex flex-wrap gap-4 pt-6">
                                <button
                                    onClick={handleDownload}
                                    className="flex items-center space-x-3 px-8 py-4 bg-gradient-to-r from-primary-500 to-primary-600 text-dark-900 rounded-xl hover:from-primary-400 hover:to-primary-500 transition-all duration-300 shadow-lg hover:shadow-xl font-bold text-lg neon-glow"
                                >
                                    <Download size={24} />
                                    <span>Download PDF</span>
                                </button>

                                {book?.buy_links && book.buy_links.map((buyLink, index) => (
                                    <button
                                        key={index}
                                        onClick={() => handleBuyClick(buyLink)}
                                        className="flex items-center space-x-3 px-8 py-4 glass border border-white/20 text-slate-300 hover:text-white hover:border-accent-400/50 hover:bg-accent-500/10 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl font-bold text-lg"
                                    >
                                        {getBrandIcon(buyLink.site)}
                                        <span>{buyLink.site}</span>
                                        <ExternalLink size={20} />
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Legal Notice */}
                    <div className="mt-12 p-6 glass border border-primary-400/30 rounded-2xl">
                        <div className="flex items-start space-x-3">
                            <Info size={24} className="text-primary-400 flex-shrink-0 mt-1" />
                            <div>
                                <h4 className="text-white font-semibold mb-2">Legal Notice</h4>
                                <p className="text-slate-400 leading-relaxed">
                                    PDF downloads are only available for public domain books. All purchase links redirect to legitimate book retailers.
                                    We respect copyright laws and only provide free access to books in the public domain.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BookDetails;