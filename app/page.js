'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import ProductGrid from '@/components/products/ProductGrid';

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    fetchFeaturedProducts();
    setIsVisible(true);
  }, []);

  const fetchFeaturedProducts = async () => {
    try {
      const res = await fetch('/api/products?featured=true&limit=8');
      const data = await res.json();

      if (data.success) {
        setFeaturedProducts(data.products);
      }
    } catch (error) {
      console.error('Failed to fetch featured products:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      {/* Enhanced Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700 text-white py-32 overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-32 w-80 h-80 bg-white/10 rounded-full blur-3xl animate-pulse-glow"></div>
          <div className="absolute -bottom-40 -left-32 w-80 h-80 bg-purple-400/20 rounded-full blur-3xl animate-pulse-glow animation-delay-1000"></div>
        </div>

        <div className="mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl relative z-10">
          <div className="flex items-center justify-between gap-8 lg:gap-12">
            {/* Left Side - Headphone Image */}
            <div className={`hidden lg:block w-1/4 ${isVisible ? 'animate-slide-in-left' : 'opacity-0'}`}>
              <div className="transform -rotate-12 image-hover-transform animate-float-slow">
                <img
                  src="/headphone.webp"
                  alt="Wireless Headphones"
                  className="w-full object-cover"
                />
              </div>
            </div>

            {/* Center - Text Content */}
            <div className={`flex-1 text-center px-4 sm:px-8 lg:px-12 ${isVisible ? 'animate-fade-in-up' : 'opacity-0'}`}>
              <h1 className="text-4xl sm:text-5xl lg:text-5xl font-bold mb-6">
                Welcome to Our Store
              </h1>
              <p className="text-lg sm:text-xl lg:text-md mb-8 max-w-2xl mx-auto leading-relaxed">
                Discover amazing products at great prices.
                <span className="block mt-2 font-semibold">Quality guaranteed with fast delivery right to your doorstep.</span>
              </p>
              <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center items-center">
                <Link
                  href="/products"
                  className="group relative bg-white text-blue-600 px-8 sm:px-12 py-3 sm:py-4 rounded-xl font-bold text-base sm:text-lg transition-smooth hover-lift overflow-hidden"
                >
                  <span className="relative z-10">Shop Now</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-100 to-purple-100 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300"></div>
                </Link>
                <Link
                  href="/about"
                  className="group border-2 border-white text-white px-8 sm:px-12 py-3 sm:py-4 rounded-xl font-bold text-base sm:text-lg transition-smooth hover-lift hover:bg-white/10"
                >
                  Learn More
                </Link>
              </div>
            </div>

            {/* Right Side - Tablet Image */}
            <div className={`hidden lg:block w-1/4 ${isVisible ? 'animate-slide-in-right' : 'opacity-0'}`}>
              <div className="transform rotate-12 image-hover-transform animate-float-slow-delayed">
                <img
                  src="/laptop.png"
                  alt="Premium Tablet"
                  className="w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-white rounded-full flex justify-center">
            <div className="w-1 h-3 bg-white rounded-full mt-2"></div>
          </div>
        </div>
      </section>

      {/* Enhanced Featured Products */}
      <section className="py-16 sm:py-20 bg-gradient-to-b from-gray-50 to-white relative overflow-hidden">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 25px 25px, #000 2%, transparent 0%), radial-gradient(circle at 75px 75px, #000 2%, transparent 0%)`,
            backgroundSize: '100px 100px'
          }}></div>
        </div>

        <div className="mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl relative z-10">
          <div className={`text-center mb-12 sm:mb-16 px-4 sm:px-8 ${isVisible ? 'animate-fade-in-up animation-delay-300' : 'opacity-0'}`}>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Featured Products
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-purple-500 mx-auto mb-6 rounded-full"></div>
            <p className="text-gray-600 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
              Handpicked selection of premium products curated just for you
            </p>
          </div>

          <div className={`px-4 sm:px-6 ${isVisible ? 'animate-fade-in-up animation-delay-500' : 'opacity-0'}`}>
            <ProductGrid products={featuredProducts} loading={loading} />
          </div>

          <div className={`text-center mt-12 sm:mt-16 px-4 ${isVisible ? 'animate-fade-in-up animation-delay-700' : 'opacity-0'}`}>
            <Link
              href="/products"
              className="group relative bg-gradient-to-r from-blue-600 to-purple-600 text-white px-12 sm:px-16 py-3 sm:py-4 rounded-xl font-bold text-base sm:text-lg transition-smooth hover-lift hover-glow overflow-hidden"
            >
              <span className="relative z-10">Explore All Products</span>
              <div className="absolute inset-0 bg-gradient-to-r from-blue-700 to-purple-700 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300"></div>
            </Link>
          </div>
        </div>
      </section>

      {/* Enhanced Features Section */}
      <section className="py-16 sm:py-20 bg-gradient-to-br from-white via-blue-50 to-purple-50 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-72 h-72 bg-blue-200/30 rounded-full -translate-x-36 -translate-y-36 blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-72 h-72 bg-purple-200/30 rounded-full translate-x-36 translate-y-36 blur-3xl"></div>

        <div className="mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl relative z-10">
          <div className={`text-center mb-12 sm:mb-16 px-4 sm:px-8 ${isVisible ? 'animate-fade-in-up' : 'opacity-0'}`}>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Why Choose Us
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-purple-500 mx-auto mb-6 rounded-full"></div>
            <p className="text-gray-600 text-base sm:text-lg max-w-2xl mx-auto">
              We're committed to providing the best shopping experience
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-12 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            {[
              {
                icon: (
                  <svg className="w-10 h-10 sm:w-12 sm:h-12 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
                  </svg>
                ),
                title: "Free Shipping",
                description: "Free shipping on all orders over $50. Fast and reliable delivery worldwide.",
                color: "blue"
              },
              {
                icon: (
                  <svg className="w-10 h-10 sm:w-12 sm:h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>
                  </svg>
                ),
                title: "Secure Payment",
                description: "Your payment information is encrypted and secure with our advanced protection.",
                color: "green"
              },
              {
                icon: (
                  <svg className="w-10 h-10 sm:w-12 sm:h-12 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>
                  </svg>
                ),
                title: "Quality Products",
                description: "We carefully select and ensure the highest quality standards for all products.",
                color: "purple"
              }
            ].map((feature, index) => (
              <div
                key={index}
                className={`group text-center p-6 sm:p-8 rounded-2xl glass border border-white/20 shadow-xl transition-smooth hover-lift ${isVisible ? 'animate-fade-in-scale' : 'opacity-0'
                  }`}
                style={{ animationDelay: `${900 + index * 200}ms` }}
              >
                <div className={`bg-${feature.color}-100 w-16 h-16 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center mx-auto mb-4 sm:mb-6 transition-smooth group-hover:scale-110`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4 text-gray-900">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed text-sm sm:text-base">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 sm:py-20 bg-gradient-to-r from-gray-900 to-blue-900 text-white relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-black/40"></div>
          <div className="absolute top-0 left-0 w-full h-full opacity-10">
            <div className="absolute inset-0" style={{
              backgroundImage: `radial-gradient(circle at 20px 20px, #fff 2%, transparent 0%)`,
              backgroundSize: '40px 40px'
            }}></div>
          </div>
        </div>

        <div className="mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl text-center relative z-10">
          <div className={`max-w-3xl mx-auto px-4 sm:px-8 ${isVisible ? 'animate-fade-in-up animation-delay-300' : 'opacity-0'}`}>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6 sm:mb-8">
              Ready to Start Shopping?
            </h2>
            <p className="text-lg sm:text-xl mb-8 sm:mb-12 text-blue-100 max-w-2xl mx-auto leading-relaxed">
              Join thousands of satisfied customers and discover your next favorite product today.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center">
              <Link
                href="/products"
                className="bg-white text-blue-600 px-8 sm:px-12 py-3 sm:py-4 rounded-xl font-bold text-base sm:text-lg transition-smooth hover-lift shadow-lg"
              >
                Browse Products
              </Link>
              <Link
                href="/contact"
                className="border-2 border-white text-white px-8 sm:px-12 py-3 sm:py-4 rounded-xl font-bold text-base sm:text-lg transition-smooth hover-lift hover:bg-white/10"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}