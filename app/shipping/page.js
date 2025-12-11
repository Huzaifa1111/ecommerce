export default function ShippingInfo() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Shipping Information</h1>
      
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="space-y-6">
          <section>
            <h2 className="text-xl font-semibold mb-3">Shipping Options</h2>
            <ul className="list-disc list-inside space-y-2 text-gray-700">
              <li><strong>Standard Shipping:</strong> 5-7 business days - $4.99</li>
              <li><strong>Express Shipping:</strong> 2-3 business days - $9.99</li>
              <li><strong>Next Day Delivery:</strong> 1 business day - $19.99</li>
              <li><strong>Free Shipping:</strong> Orders over $50 (Standard shipping only)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">Delivery Areas</h2>
            <p className="text-gray-700">
              We currently ship to all 50 US states. International shipping available for select countries.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">Order Processing</h2>
            <p className="text-gray-700">
              Orders are processed within 1-2 business days. You will receive a tracking number once your order ships.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}