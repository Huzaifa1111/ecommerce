export default function TermsOfService() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Terms of Service</h1>
      
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="space-y-6">
          <section>
            <h2 className="text-xl font-semibold mb-3">Account Terms</h2>
            <ul className="list-disc list-inside space-y-2 text-gray-700">
              <li>You must be 18 years or older to use our service</li>
              <li>You are responsible for maintaining account security</li>
              <li>You must provide accurate and complete information</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">Product Information</h2>
            <p className="text-gray-700">
              We strive to display accurate product information, but colors may vary slightly 
              due to monitor settings. All prices are subject to change without notice.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">Order Acceptance</h2>
            <p className="text-gray-700">
              Your receipt of an order confirmation does not constitute our acceptance of your order. 
              We reserve the right to cancel any order for any reason.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">Limitation of Liability</h2>
            <p className="text-gray-700">
              E-Store shall not be liable for any indirect, special, or consequential damages 
              arising out of your use of our services.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}