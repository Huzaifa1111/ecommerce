export default function AboutUs() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-8 sm:py-12 lg:py-16">
      <div className="mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
        {/* Enhanced Hero Section */}
        <div className="text-center mb-16 lg:mb-20 px-4 sm:px-8 lg:px-12">
          {/* Animated Logo/Badge */}
          <div className="flex justify-center mb-6 lg:mb-8">
            <div className="relative">
              <div className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-2xl transform hover:scale-105 transition-all duration-300">
                <span className="text-2xl sm:text-3xl lg:text-4xl text-white">🛍️</span>
              </div>
              <div className="absolute -top-2 -right-2 w-6 h-6 sm:w-8 sm:h-8 bg-yellow-400 rounded-full flex items-center justify-center shadow-lg">
                <span className="text-xs sm:text-sm text-white font-bold">✓</span>
              </div>
            </div>
          </div>

          {/* Main Heading */}
          <div className="max-w-4xl mx-auto">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold text-gray-900 mb-4 lg:mb-6 leading-tight">
              <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-blue-800 bg-clip-text text-transparent">
                Redefining Online
              </span>
              <br />
              <span className="bg-gradient-to-r from-gray-900 via-blue-900 to-gray-900 bg-clip-text text-transparent">
                Shopping Excellence
              </span>
            </h1>
            
            {/* Subheading */}
            <p className="text-lg sm:text-xl lg:text-2xl text-gray-600 mb-6 lg:mb-8 leading-relaxed max-w-3xl mx-auto">
              Where <span className="font-semibold text-blue-600">innovation</span> meets{" "}
              <span className="font-semibold text-purple-600">convenience</span> in every purchase
            </p>

            {/* Supporting Text */}
            <p className="text-base sm:text-lg text-gray-500 max-w-2xl mx-auto leading-relaxed">
              Since 2024, we've been committed to delivering exceptional e-commerce experiences 
              through cutting-edge technology, curated products, and unparalleled customer service.
            </p>
          </div>

          {/* Trust Indicators */}
          <div className="flex flex-wrap justify-center gap-6 sm:gap-8 mt-8 lg:mt-12 px-4">
            <div className="flex items-center gap-2 text-sm sm:text-base text-gray-600">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>Trusted by 50,000+ Customers</span>
            </div>
            <div className="flex items-center gap-2 text-sm sm:text-base text-gray-600">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>Premium Product Selection</span>
            </div>
            <div className="flex items-center gap-2 text-sm sm:text-base text-gray-600">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>24/7 Customer Support</span>
            </div>
          </div>
        </div>

        {/* Mission & Vision with Modern Cards */}
        <div className="grid lg:grid-cols-2 gap-6 sm:gap-8 mb-16 lg:mb-20 px-4 sm:px-6 lg:px-8">
          <div className="group relative bg-white rounded-2xl shadow-xl p-6 sm:p-8 hover:shadow-2xl transition-all duration-300 border border-gray-100">
            <div className="absolute -top-3 -left-3 w-6 h-6 bg-blue-500 rounded-full opacity-20 group-hover:opacity-30 transition-opacity"></div>
            <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mb-4 sm:mb-6 shadow-lg">
              <span className="text-xl sm:text-2xl text-white">🎯</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3 sm:mb-4">Our Mission</h2>
            <p className="text-gray-600 leading-relaxed text-base sm:text-lg">
              To revolutionize online shopping by providing a curated selection of premium products, 
              competitive pricing, and a customer-first approach that sets new industry standards.
            </p>
          </div>

          <div className="group relative bg-white rounded-2xl shadow-xl p-6 sm:p-8 hover:shadow-2xl transition-all duration-300 border border-gray-100">
            <div className="absolute -top-3 -right-3 w-6 h-6 bg-purple-500 rounded-full opacity-20 group-hover:opacity-30 transition-opacity"></div>
            <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center mb-4 sm:mb-6 shadow-lg">
              <span className="text-xl sm:text-2xl text-white">👁️</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3 sm:mb-4">Our Vision</h2>
            <p className="text-gray-600 leading-relaxed text-base sm:text-lg">
              To create the world's most trusted digital marketplace where innovation meets 
              convenience, empowering customers to discover and purchase with confidence.
            </p>
          </div>
        </div>

        {/* Core Values with Icons */}
        <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8 lg:p-12 mb-16 lg:mb-20 border border-gray-100 mx-4 sm:mx-6 lg:mx-8">
          <div className="text-center mb-8 sm:mb-12 px-4">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">Our Core Values</h2>
            <p className="text-gray-600 text-base sm:text-lg max-w-2xl mx-auto">
              The principles that guide every decision we make and every interaction we have.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6 sm:gap-8 px-4 sm:px-0">
            <div className="text-center group hover:transform hover:scale-105 transition-all duration-300">
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 sm:mb-6 shadow-lg group-hover:shadow-xl">
                <span className="text-2xl sm:text-3xl text-white">💎</span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2 sm:mb-3">Excellence</h3>
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                We pursue perfection in every detail, from product selection to customer service, 
                ensuring unparalleled quality across all touchpoints.
              </p>
            </div>
            
            <div className="text-center group hover:transform hover:scale-105 transition-all duration-300">
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-4 sm:mb-6 shadow-lg group-hover:shadow-xl">
                <span className="text-2xl sm:text-3xl text-white">🤝</span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2 sm:mb-3">Integrity</h3>
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                We build trust through transparency, honesty, and reliability in all our 
                business practices and customer relationships.
              </p>
            </div>
            
            <div className="text-center group hover:transform hover:scale-105 transition-all duration-300">
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-4 sm:mb-6 shadow-lg group-hover:shadow-xl">
                <span className="text-2xl sm:text-3xl text-white">🚀</span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2 sm:mb-3">Innovation</h3>
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                We continuously evolve our platform and services, leveraging cutting-edge 
                technology to enhance the shopping experience.
              </p>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl shadow-2xl p-6 sm:p-8 lg:p-12 text-white mb-16 lg:mb-20 mx-4 sm:mx-6 lg:mx-8">
          <div className="text-center mb-8 sm:mb-12 px-4">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-3 sm:mb-4">By The Numbers</h2>
            <p className="text-blue-100 text-base sm:text-lg opacity-90">
              Our journey in numbers, showcasing our growth and impact.
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 lg:gap-8 text-center px-4 sm:px-0">
            <div>
              <div className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-1 sm:mb-2">50K+</div>
              <div className="text-blue-100 opacity-90 text-sm sm:text-base">Happy Customers</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-1 sm:mb-2">10K+</div>
              <div className="text-blue-100 opacity-90 text-sm sm:text-base">Products Available</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-1 sm:mb-2">24/7</div>
              <div className="text-blue-100 opacity-90 text-sm sm:text-base">Customer Support</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-1 sm:mb-2">99.9%</div>
              <div className="text-blue-100 opacity-90 text-sm sm:text-base">Uptime Guarantee</div>
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <div className="mb-16 lg:mb-20 px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">Why Choose E-Store?</h2>
            <p className="text-gray-600 text-base sm:text-lg max-w-2xl mx-auto">
              Experience the difference with features designed around your needs.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <div className="bg-white rounded-xl p-4 sm:p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 group">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-3 sm:mb-4 group-hover:bg-blue-500 group-hover:transform group-hover:scale-110 transition-all duration-300">
                <span className="text-lg sm:text-xl group-hover:text-white">🚚</span>
              </div>
              <h3 className="font-bold text-gray-900 mb-2 text-base sm:text-lg">Lightning Fast Delivery</h3>
              <p className="text-gray-600 text-xs sm:text-sm">
                Free express shipping on orders over $50 with real-time tracking.
              </p>
            </div>

            <div className="bg-white rounded-xl p-4 sm:p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 group">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-green-100 rounded-lg flex items-center justify-center mb-3 sm:mb-4 group-hover:bg-green-500 group-hover:transform group-hover:scale-110 transition-all duration-300">
                <span className="text-lg sm:text-xl group-hover:text-white">🔒</span>
              </div>
              <h3 className="font-bold text-gray-900 mb-2 text-base sm:text-lg">Bank-Level Security</h3>
              <p className="text-gray-600 text-xs sm:text-sm">
                Military-grade encryption protecting your data and transactions.
              </p>
            </div>

            <div className="bg-white rounded-xl p-4 sm:p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 group">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-3 sm:mb-4 group-hover:bg-purple-500 group-hover:transform group-hover:scale-110 transition-all duration-300">
                <span className="text-lg sm:text-xl group-hover:text-white">💎</span>
              </div>
              <h3 className="font-bold text-gray-900 mb-2 text-base sm:text-lg">Quality Assured</h3>
              <p className="text-gray-600 text-xs sm:text-sm">
                Every product undergoes rigorous quality checks and verification.
              </p>
            </div>

            <div className="bg-white rounded-xl p-4 sm:p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 group">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-3 sm:mb-4 group-hover:bg-orange-500 group-hover:transform group-hover:scale-110 transition-all duration-300">
                <span className="text-lg sm:text-xl group-hover:text-white">↩️</span>
              </div>
              <h3 className="font-bold text-gray-900 mb-2 text-base sm:text-lg">Hassle-Free Returns</h3>
              <p className="text-gray-600 text-xs sm:text-sm">
                30-day return policy with free return shipping for all customers.
              </p>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-gray-900 to-blue-900 rounded-2xl p-6 sm:p-8 lg:p-12 text-white">
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-3 sm:mb-4">Ready to Experience the Difference?</h2>
            <p className="text-gray-300 text-base sm:text-lg mb-6 sm:mb-8 max-w-2xl mx-auto">
              Join thousands of satisfied customers who trust E-Store for their shopping needs.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
              <button className="bg-white text-blue-600 px-6 sm:px-8 py-2 sm:py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors duration-300 shadow-lg text-sm sm:text-base">
                Start Shopping Now
              </button>
              <button className="border-2 border-white text-white px-6 sm:px-8 py-2 sm:py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-all duration-300 text-sm sm:text-base">
                Contact Our Team
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}