from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import json
import os
from typing import List, Optional

app = Flask(__name__)
CORS(app, origins=["*"])  # Allow all origins for Vercel deployment

# In-memory storage for demo (use a real database in production)
favorites_storage = {}
search_history = []

@app.route("/api")
def root():
    return {"message": "ReadHub API is running on Vercel"}

@app.route("/api/search")
def search_books():
    """Search for books using Open Library API"""
    book_name = request.args.get('book_name')
    if not book_name:
        return jsonify({"error": "book_name parameter is required"}), 400
    
    books = []
    
    try:
        # Search Open Library API
        ol_response = requests.get(f"https://openlibrary.org/search.json?title={book_name}&limit=10")
        if ol_response.status_code == 200:
            ol_data = ol_response.json()
            
            for doc in ol_data.get('docs', []):
                book_id = doc.get('key', '').replace('/works/', '')
                title = doc.get('title', 'Unknown Title')
                author = ', '.join(doc.get('author_name', ['Unknown Author']))
                
                # Get cover image
                cover_url = None
                if doc.get('cover_i'):
                    cover_url = f"https://covers.openlibrary.org/b/id/{doc['cover_i']}-M.jpg"
                
                # Check for free PDF - more reliable method
                pdf_url = None
                if doc.get('public_scan_b', False) and doc.get('ia'):
                    # Use Internet Archive identifier if available
                    ia_id = doc['ia'][0] if isinstance(doc['ia'], list) else doc['ia']
                    pdf_url = f"https://archive.org/details/{ia_id}"
                elif doc.get('has_fulltext', False) and doc.get('ia'):
                    ia_id = doc['ia'][0] if isinstance(doc['ia'], list) else doc['ia']
                    pdf_url = f"https://archive.org/details/{ia_id}"
                
                # Generate buy links with site names
                buy_links = [
                    {"site": "Amazon", "url": f"https://www.amazon.com/s?k={title.replace(' ', '+')}"},
                    {"site": "Barnes & Noble", "url": f"https://www.barnesandnoble.com/s/{title.replace(' ', '+')}"},
                ]
                
                books.append({
                    "book_id": book_id,
                    "title": title,
                    "author": author,
                    "cover_url": cover_url,
                    "pdf_url": pdf_url,
                    "buy_links": buy_links
                })
        
        # Store search in history (in-memory for demo)
        search_history.append(book_name)
        
        return jsonify(books[:10])  # Limit to 10 results
        
    except Exception as e:
        return jsonify({"error": f"Search failed: {str(e)}"}), 500

@app.route("/api/download")
def get_download_link():
    """Get PDF download link for free/public domain books"""
    book_id = request.args.get('book_id')
    if not book_id:
        return jsonify({"error": "book_id parameter is required"}), 400
    
    try:
        # Check if book has free PDF available using Internet Archive API
        ia_response = requests.get(f"https://archive.org/metadata/{book_id}")
        if ia_response.status_code == 200:
            metadata = ia_response.json()
            if metadata.get('files'):
                # Look for PDF files
                for file in metadata['files']:
                    if file.get('format') == 'Text PDF' or file['name'].endswith('.pdf'):
                        pdf_url = f"https://archive.org/download/{book_id}/{file['name']}"
                        return jsonify({"pdf_url": pdf_url})
        
        return jsonify({"pdf_url": None})
            
    except Exception as e:
        return jsonify({"error": f"Download check failed: {str(e)}"}), 500

@app.route("/api/buy")
def get_buy_links():
    """Get purchase links for a book"""
    book_id = request.args.get('book_id')
    if not book_id:
        return jsonify({"error": "book_id parameter is required"}), 400
    
    try:
        # Get book details from Open Library
        ol_response = requests.get(f"https://openlibrary.org/works/{book_id}.json")
        if ol_response.status_code == 200:
            book_data = ol_response.json()
            title = book_data.get('title', 'Unknown Title')
            
            buy_links = [
                {"site": "Amazon", "url": f"https://www.amazon.com/s?k={title.replace(' ', '+')}"},
                {"site": "Barnes & Noble", "url": f"https://www.barnesandnoble.com/s/{title.replace(' ', '+')}"},
                {"site": "Goodreads", "url": f"https://www.goodreads.com/search?q={title.replace(' ', '+')}"},
            ]
            
            return jsonify({"buy_links": buy_links})
        else:
            return jsonify({"error": "Book not found"}), 404
            
    except Exception as e:
        return jsonify({"error": f"Failed to get buy links: {str(e)}"}), 500

@app.route("/api/favorites", methods=["GET"])
def get_favorites():
    """Get all favorite books"""
    try:
        result = []
        for book_id, book_data in favorites_storage.items():
            result.append(book_data)
        
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": f"Failed to get favorites: {str(e)}"}), 500

@app.route("/api/favorites", methods=["POST"])
def add_favorite():
    """Add a book to favorites"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({"error": "No data provided"}), 400
            
        book_id = data['book_id']
        favorites_storage[book_id] = data
        
        return jsonify({"message": "Book added to favorites"})
    except Exception as e:
        return jsonify({"error": f"Failed to add favorite: {str(e)}"}), 500

@app.route("/api/favorites/<book_id>", methods=["DELETE"])
def remove_favorite(book_id):
    """Remove a book from favorites"""
    try:
        if book_id in favorites_storage:
            del favorites_storage[book_id]
        
        return jsonify({"message": "Book removed from favorites"})
    except Exception as e:
        return jsonify({"error": f"Failed to remove favorite: {str(e)}"}), 500

@app.route("/api/favorites/check/<book_id>", methods=["GET"])
def check_favorite(book_id):
    """Check if a book is in favorites"""
    try:
        is_favorite = book_id in favorites_storage
        return jsonify({"is_favorite": is_favorite})
    except Exception as e:
        return jsonify({"error": f"Failed to check favorite: {str(e)}"}), 500

# Vercel serverless function handler
def handler(request):
    return app(request.environ, lambda status, headers: None)