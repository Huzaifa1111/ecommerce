import { AuthProvider } from '../contexts/AuthContext';
import { CartProvider } from '../contexts/CartContext';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { AppProvider } from '@/contexts/AppContext'; 

import { Toaster } from 'react-hot-toast';
import './globals.css';

export const metadata = {
  title: 'E-Commerce Store',
  description: 'A modern e-commerce store built with Next.js',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning className="font-poppins">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body suppressHydrationWarning className="font-poppins antialiased">
        <AuthProvider>
                    <AppProvider> {/* ADD THIS */}

          <CartProvider>
            <div className="min-h-screen flex flex-col">
              <Navbar />
              <main className="flex-1">
                {children}
              </main>
              <Footer />
            </div>
            <Toaster 
              position="top-right"
              toastOptions={{
                duration: 4000,
                success: {
                  duration: 3000,
                  style: {
                    background: '#10b981',
                    color: 'white',
                  },
                },
                error: {
                  duration: 4000,
                  style: {
                    background: '#ef4444',
                    color: 'white',
                  },
                },
              }}
            />
          </CartProvider>
                    </AppProvider> {/* ADD THIS */}

        </AuthProvider>
      </body>
    </html>
  );
}