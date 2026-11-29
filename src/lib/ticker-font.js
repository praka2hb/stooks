import { Doto } from 'next/font/google';

// Dot-matrix face for the stock ticker tape (every page), with round dots (ROND) like an LED board.
export const tickerFont = Doto({ subsets: ['latin'], axes: ['ROND'], variable: '--font-ticker', display: 'swap' });
