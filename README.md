# Smart Study Planner - Setup Guide

## Quick Start

### 1. Prerequisites
Make sure you have the following installed:
- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js)
- A modern web browser (Chrome, Firefox, Safari, Edge)

### 2. Installation

```bash
# Navigate to project directory
cd smart-study-planner

# Install dependencies
npm install

# Install additional required packages
npm install react react-dom lucide-react
npm install --save-dev tailwindcss postcss autoprefixer
npm install --save-dev @testing-library/react @testing-library/jest-dom jest

# Initialize Tailwind CSS
npx tailwindcss init -p
```

### 3. Project Structure
```
smart-study-planner/
├── public/              # Static files
│   ├── index.html
│   └── manifest.json
├── src/
│   ├── index.js        # Entry point
│   ├── App.js          # Main component
│   ├── components/     # UI components
│   ├── ai/             # AI algorithms
│   ├── utils/          # Helper functions
│   └── styles/         # CSS files
├── tests/              # Test files
├── docs/               # Documentation
└── package.json        # Dependencies
```

### 4. Running the Application

```bash
# Start development server
npm start

# Application will open at http://localhost:3000
```

### 5. Running Tests

```bash
# Run all tests
npm test

# Run tests with coverage
npm test -- --coverage

# Run specific test file
npm test fuzzy.test.js
```

### 6. Building for Production

```bash
# Create production build
npm run build

# Files will be in /build directory
# Deploy these files to your web server
```

## Common Issues & Solutions

### Issue: "Module not found: Can't resolve 'lucide-react'"
**Solution:**
```bash
npm install lucide-react
```

### Issue: Tailwind CSS not working
**Solution:**
Ensure `tailwind.config.js` and `postcss.config.js` exist:

```javascript
// postcss.config.js
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

### Issue: Tests failing
**Solution:**
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
npm test
```

## Development Tips

### Hot Reload
The development server supports hot reload - changes appear automatically.

### Browser Console
Open Developer Tools (F12) to see console logs and debug.

### Code Structure
- Keep components small and focused
- AI logic is separate from UI
- Tests mirror source structure

## Deployment Options

### Option 1: Vercel (Recommended)
```bash
npm install -g vercel
vercel login
vercel --prod
```

### Option 2: GitHub Pages
```bash
npm install gh-pages --save-dev
# Add to package.json:
# "homepage": "https://yourusername.github.io/smart-study-planner"
npm run deploy
```

### Option 3: Netlify
1. Push code to GitHub
2. Connect repository to Netlify
3. Build command: `npm run build`
4. Publish directory: `build`

## Environment Variables

Create `.env` file in root:
```
REACT_APP_VERSION=1.0.0
REACT_APP_API_URL=http://localhost:3000
```

## Performance Optimization

### Code Splitting
React automatically splits code for better performance.

### Lazy Loading
```javascript
const Component = React.lazy(() => import('./Component'));
```

### Production Build
Always use production build for deployment:
```bash
npm run build
```

## Support

For issues or questions:
1. Check documentation in `/docs`
2. Review test files for examples
3. Open issue on GitHub
4. Contact: your.email@example.com

## License
MIT License - See LICENSE file for details             