export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        hpl: {
          blue: '#0b1120',
          blueSoft: '#14213d',
          gold: '#d4af37',
          goldSoft: '#f5d76e',
          black: '#050816'
        }
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(212,175,55,0.15), 0 20px 60px rgba(0,0,0,0.45)'
      },
      backgroundImage: {
        arena: 'radial-gradient(circle at top left, rgba(212,175,55,0.16), transparent 30%), radial-gradient(circle at top right, rgba(59,130,246,0.14), transparent 24%), linear-gradient(180deg, #050816 0%, #0b1120 55%, #050816 100%)'
      }
    }
  },
  plugins: []
};
