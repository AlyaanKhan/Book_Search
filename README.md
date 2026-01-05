# ReadHub

A modern web application where users can search for books, download free PDFs (public domain), save favorites, and discover purchase options from trusted retailers.

## ✨ Features

- 🔍 **Smart Search** - Search millions of books by title, author, or keywords
- 📚 **Free Downloads** - Access public domain books as PDFs
- ❤️ **Favorites Collection** - Save and organize your favorite books
- 🛒 **Purchase Options** - Find books on Amazon, Barnes & Noble, and more
- 🎨 **Modern UI** - Beautiful, responsive design with smooth animations
- 📱 **Mobile Friendly** - Works perfectly on all devices

## 🚀 Tech Stack

**Frontend:**
- React (latest) with modern hooks
- Tailwind CSS with custom design system
- Lucide React icons
- Responsive design with animations

**Backend:**
- Flask (Python) - Simple and reliable
- SQLite database for favorites and search history
- External APIs: Open Library API for book data

## 🎨 Design System

- **Primary Color**: Yellow gradient (#eab308 to #ca8a04)
- **Secondary Color**: Orange gradient (#f97316 to #ea580c)
- **Dark Theme**: Deep slate backgrounds with glass morphism
- **Typography**: Inter font family
- **Animations**: Smooth transitions and micro-interactions

## 🌐 Deployment

### Quick Deploy to Vercel

1. **Fork this repository**
2. **Connect to Vercel:**
   - Go to [vercel.com](https://vercel.com)
   - Import your GitHub repository
   - Deploy automatically!

3. **Or use Vercel CLI:**
   ```bash
   npm install -g vercel
   vercel --prod
   ```

### Local Development

**Backend Setup:**
```bash
cd backend
pip install -r requirements.txt
python main.py
```

**Frontend Setup:**
```bash
cd frontend
npm install
npm start
```

## 📖 API Endpoints

- `GET /search?book_name=<name>` - Search for books
- `GET /download?book_id=<id>` - Get PDF download link
- `GET /buy?book_id=<id>` - Get purchase links
- `GET /favorites` - Get user's favorite books
- `POST /favorites` - Add book to favorites
- `DELETE /favorites/<id>` - Remove from favorites

## 🎯 Features Showcase

### Search & Discovery
- Real-time book search with Open Library API
- Beautiful book cards with covers and metadata
- Trending searches and suggestions
- Advanced filtering and sorting

### Favorites System
- Heart-click to save books
- Personal library management
- Collection statistics
- Persistent storage

### Modern UI/UX
- Dark theme with yellow accents
- Glass morphism design
- Smooth animations and transitions
- Mobile-responsive layout
- Loading states and error handling

## 🔒 Legal Notice

This application only serves free/public domain PDFs. All purchase links redirect to legal sources. We respect copyright laws and only provide free access to books in the public domain.

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🌟 Live Demo

Visit the live application: [ReadHub on Vercel](https://your-app-name.vercel.app)

---

Built with ❤️ using React, Flask, and modern web technologies.

## Getting Started

### Backend Setup
```bash
cd backend
pip install -r requirements.txt
python main.py
```

### Frontend Setup
```bash
cd frontend
npm install
npm start
```

## API Endpoints

- `GET /search?book_name=<name>` - Search for books
- `GET /download?book_id=<id>` - Get PDF download link
- `GET /buy?book_id=<id>` - Get purchase links

## Legal Notice

This application only serves free/public domain PDFs. All purchase links redirect to legal sources.