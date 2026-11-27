module.exports = {
  content: ['./src/**/*.{html,js}'],
  theme: {
    colors: {
      white: '#FFFFFF',
      black: '#000000',
      transparent: 'transparent',
      primary: '#e92063',
      gray: '#3b3b3b',
      danger: '#D34053',
      grey: {
        100: '#15171c',
        200: '#F1F1F4',
        500: '#99A1B7',
      },
      slate: {
        100: '#dbdfe9',
      },
      red: '#FF0000',
      blue: '#0000FF',
      lightBlue: {
        100: '#f8fafc',
        200: '#f2f2f2',
      },
      'light-gray': '#D3D3D3',
      'dark-gray': '#231f206f',
      green: '#3CD856',
      // Shadcn colors
      foreground: '#0f172a',
      'muted-foreground': '#64748b',
      background: '#ffffff',
      card: '#ffffff',
      'card-foreground': '#0f172a',
      'primary-foreground': '#ffffff',
      border: '#e2e8f0',
      input: '#e2e8f0',
      muted: '#f1f5f9',
      accent: '#f1f5f9',
      'accent-foreground': '#0f172a',
      ring: '#e92063',
    },
    extend: {
      boxShadow: {
        card: '0 6px 1rem rgba(25,24,24,0.1), 0 0.5rem 1rem -0.75rem rgba(25,24,24,0.1)',
        '3xl': '-3px 0 15px 0px rgba(0, 0, 0, 0.1)',
        up: '0px -10px 30px rgba(59,59,59,.3)',
      },
      backgroundSize: {
        '50%': '50%',
      },
      flex: {
        1: '1 1 0%',
        2: '2 2 0%',
        48: '0 0 48%',
      },
      backgroundImage: {
        liner:
          'linear-gradient(180deg, rgba(59,59,59,1) 20%, rgba(59,59,59,1) 80%, rgba(233,32,99,0.85) 100%);',
        liner_white:
          'linear-gradient(180deg, rgba(59,59,59,1) 20%, rgba(59,59,59,1) 40%, rgba(233,32,99,0.15) 100%);',
      },
    },
    screens: {
      small: '400px',

      xs: '480px',

      sm: '640px',

      md: '768px',

      lg: '1024px',

      large: '1200px',

      xl: '1400px',

      '2xl': '1536px',
    },
  },
  plugins: [
    function ({ addUtilities }) {
      const newUtilities = {
        '.to-gray-700': {
          'background-color': '#3b3b3b',
        },
      }
      addUtilities(newUtilities, ['responsive', 'hover'])
    },
  ],
}
