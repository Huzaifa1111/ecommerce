export default function ReturnsRefunds() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Returns & Refunds</h1>
      
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="space-y-6">
          <section>
            <h2 className="text-xl font-semibold mb-3">Return Policy</h2>
            <ul className="list-disc list-inside space-y-2 text-gray-700">
              <li>30-day return policy from purchase date</li>
              <li>Items must be in original condition with tags attached</li>
              <li>Return shipping is free for defective items</li>
              <li>Refunds processed within 5-7 business days</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">How to Return</h2>
            <ol className="list-decimal list-inside space-y-2 text-gray-700">
              <li>Contact our support team to initiate return</li>
              <li>Print provided shipping label</li>
              <li>Package items securely</li>
              <li>Drop at any shipping location</li>
            </ol>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">Non-Returnable Items</h2>
            <p className="text-gray-700">
              Personalized items, digital products, and clearance items are final sale and cannot be returned.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}