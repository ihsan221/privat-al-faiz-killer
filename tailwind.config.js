/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        // Diatur di index.css: bulat dan ceria untuk latihan, polos untuk ruang try out.
        sans: ['var(--huruf-isi)'],
        display: ['var(--huruf-judul)'],
      },
      fontWeight: { extrabold: '700' },
      // Bulat di halaman latihan, siku di ruang try out.
      borderRadius: { md: 'var(--r-md)', lg: 'var(--r-lg)', xl: 'var(--r-xl)', '2xl': 'var(--r-2xl)', '3xl': 'var(--r-3xl)' },
      colors: {
        canvas: 'rgb(var(--canvas) / <alpha-value>)',
        hairline: 'rgb(var(--hairline) / <alpha-value>)',
        // Hitam pensil 2B: bulatan terisi dan tombol utama.
        pencil: '#2b2d31',
        // Tinta cetak lembar jawaban. Menggantikan `blue` bawaan Tailwind.
        blue: {
          50: '#ecf9fb', 100: '#d8f2f6', 200: '#ade3eb', 300: '#7ccfdb', 400: '#3aa9ba',
          500: '#0f8ea2', 600: '#0a7d91', 700: '#086577', 800: '#0a5160', 900: '#0b414e', 950: '#12303a',
        },
        // Penanda ragu-ragu dan yang sedang berjalan.
        sun: { DEFAULT: '#ffcb2e', soft: '#fff5d6', deep: '#e5a800' },
        // Satu warna untuk tiap subtes, dipakai di semua halaman.
        twk: { DEFAULT: '#0a74c4', soft: '#e3f0fa', ink: '#07518a' },
        tiu: { DEFAULT: '#0b8a63', soft: '#dff3ea', ink: '#075e43' },
        tkp: { DEFAULT: '#e07b00', soft: '#fdf0dd', ink: '#8a4600' },
      },
    },
  },
}
