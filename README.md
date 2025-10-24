# Career Pivot Navigator

AI-powered career matching tool with resume analysis and O*NET integration.

## Features

- 🤖 AI Resume Analysis (Claude API)
- 📊 135+ Career Database
- 🎯 Weighted Skill/Interest/Values Matching
- 🌐 O*NET Integration (900+ occupations)
- 🚀 Remote-Friendly Career Indicators
- ✨ Hidden Gem Career Discovery

## Quick Start - Local Development

1. Install dependencies:
```bash
npm install
```

2. Install Tailwind CSS:
```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init
```

3. Start the development server:
```bash
npm start
```

The app will open at `http://localhost:3000`

## Deploy to Vercel (Recommended)

### Option 1: Drag & Drop
1. Create a free account at [vercel.com](https://vercel.com)
2. Drag the entire project folder to the Vercel dashboard
3. Done! Your app will be live in 30 seconds

### Option 2: GitHub Integration
1. Push this code to GitHub
2. Go to [vercel.com](https://vercel.com) and sign up
3. Click "New Project"
4. Import your GitHub repository
5. Vercel will auto-detect it's a React app
6. Click "Deploy"

### Environment Variables (Optional - for hiding credentials)

If you want to hide your O*NET credentials:

1. In Vercel Dashboard → Settings → Environment Variables, add:
   - `REACT_APP_ONET_USERNAME` = `normaneng@gmail.com`
   - `REACT_APP_ONET_PASSWORD` = `m&a27P%evM^bvPSL`

2. Update `src/App.tsx` lines 26-27 to:
```javascript
const ONET_USERNAME = process.env.REACT_APP_ONET_USERNAME || 'normaneng@gmail.com';
const ONET_PASSWORD = process.env.REACT_APP_ONET_PASSWORD || 'm&a27P%evM^bvPSL';
```

## Deploy to Netlify

1. Go to [netlify.com](https://netlify.com) and sign up
2. Drag the project folder or connect GitHub
3. Build command: `npm run build`
4. Publish directory: `build`
5. Deploy!

## Project Structure

```
career-pivot-project/
├── public/
│   └── index.html
├── src/
│   ├── App.tsx          # Main application component
│   ├── index.tsx        # Entry point
│   └── index.css        # Tailwind styles
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── README.md
```

## Tech Stack

- React 18
- TypeScript
- Tailwind CSS
- Lucide React (icons)
- Claude API (resume analysis)
- O*NET Web Services API

## License

MIT

## Credits

- Career data: Custom curated + O*NET Database
- Icons: Lucide React
- AI: Anthropic Claude
- Occupational data: U.S. Department of Labor O*NET Program
