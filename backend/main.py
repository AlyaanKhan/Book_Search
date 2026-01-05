from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import sqlite3
import json
from typing import List, Optional

app = Flask(__name__)
CORS(app, origins=["http://localhost:3000"], methods=["GET", "POST", "DELETE", "OPTIONS"])

# Database setup
def init_db():
    conn = sqlite3.connect('bookhub.db')
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS search_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            query TEXT NOT NULL,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS favorites (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            book_id TEXT NOT NULL UNIQUE,
            title TEXT NOT NULL,
            author TEXT NOT NULL,
            cover_url TEXT,
            pdf_url TEXT,
            buy_links TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    conn.commit()
    conn.close()

init_db()

@app.route("/")
def root():
    return {"message": "BookHub API is running"}

@app.route("/search")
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
        
        # Store search in history
        conn = sqlite3.connect('bookhub.db')
        cursor = conn.cursor()
        cursor.execute("INSERT INTO search_history (query) VALUES (?)", (book_name,))
        conn.commit()
        conn.close()
        
        return jsonify(books[:10])  # Limit to 10 results
        
    except Exception as e:
        return jsonify({"error": f"Search failed: {str(e)}"}), 500

@app.route("/download")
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

@app.route("/buy")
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

@app.route("/favorites", methods=["GET"])
def get_favorites():
    """Get all favorite books"""
    try:
        conn = sqlite3.connect('bookhub.db')
        cursor = conn.cursor()
        cursor.execute("SELECT book_id, title, author, cover_url, pdf_url, buy_links FROM favorites ORDER BY timestamp DESC")
        favorites = cursor.fetchall()
        conn.close()
        
        result = []
        for fav in favorites:
            try:
                buy_links = json.loads(fav[5]) if fav[5] else []
            except:
                buy_links = []
            
            result.append({
                "book_id": fav[0],
                "title": fav[1],
                "author": fav[2],
                "cover_url": fav[3],
                "pdf_url": fav[4],
                "buy_links": buy_links
            })
        
        return jsonify(result)
    except Exception as e:
        print(f"Error getting favorites: {e}")
        return jsonify({"error": f"Failed to get favorites: {str(e)}"}), 500

@app.route("/favorites", methods=["POST"])
def add_favorite():
    """Add a book to favorites"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({"error": "No data provided"}), 400
            
        conn = sqlite3.connect('bookhub.db')
        cursor = conn.cursor()
        
        # Convert buy_links to JSON string for storage
        buy_links_json = json.dumps(data.get('buy_links', []))
        
        cursor.execute("""
            INSERT OR REPLACE INTO favorites (book_id, title, author, cover_url, pdf_url, buy_links)
            VALUES (?, ?, ?, ?, ?, ?)
        """, (
            data['book_id'],
            data['title'],
            data['author'],
            data.get('cover_url'),
            data.get('pdf_url'),
            buy_links_json
        ))
        
        conn.commit()
        conn.close()
        
        return jsonify({"message": "Book added to favorites"})
    except Exception as e:
        print(f"Error adding favorite: {e}")
        return jsonify({"error": f"Failed to add favorite: {str(e)}"}), 500

@app.route("/favorites/<book_id>", methods=["DELETE"])
def remove_favorite(book_id):
    """Remove a book from favorites"""
    try:
        conn = sqlite3.connect('bookhub.db')
        cursor = conn.cursor()
        cursor.execute("DELETE FROM favorites WHERE book_id = ?", (book_id,))
        conn.commit()
        conn.close()
        
        return jsonify({"message": "Book removed from favorites"})
    except Exception as e:
        print(f"Error removing favorite: {e}")
        return jsonify({"error": f"Failed to remove favorite: {str(e)}"}), 500

@app.route("/favorites/check/<book_id>", methods=["GET"])
def check_favorite(book_id):
    """Check if a book is in favorites"""
    try:
        conn = sqlite3.connect('bookhub.db')
        cursor = conn.cursor()
        cursor.execute("SELECT COUNT(*) FROM favorites WHERE book_id = ?", (book_id,))
        is_favorite = cursor.fetchone()[0] > 0
        conn.close()
        
        return jsonify({"is_favorite": is_favorite})
    except Exception as e:
        print(f"Error checking favorite: {e}")
        return jsonify({"error": f"Failed to check favorite: {str(e)}"}), 500

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000, debug=True)