export default function FAQ() {
  const faqs = [
    {
      question: "How long does shipping take?",
      answer: "Standard shipping takes 5-7 business days, express takes 2-3 days, and next day delivery is available."
    },
    {
      question: "Do you offer international shipping?",
      answer: "Yes, we ship to select countries. Contact support for specific international shipping rates."
    },
    {
      question: "What payment methods do you accept?",
      answer: "We accept all major credit cards, PayPal, Apple Pay, and Google Pay."
    },
    {
      question: "How can I track my order?",
      answer: "You'll receive a tracking number via email once your order ships. You can also check your order status in your account dashboard."
    },
    {
      question: "What is your return policy?",
      answer: "We offer a 30-day return policy for items in original condition. See our Returns & Refunds page for details."
    },
    {
      question: "Do you price match?",
      answer: "Yes, we offer price matching within 7 days of purchase. Contact support with the competitor's details."
    }
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Frequently Asked Questions</h1>
      
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="space-y-6">
          {faqs.map((faq, index) => (
            <div key={index} className="border-b border-gray-200 pb-4 last:border-b-0">
              <h3 className="text-lg font-semibold mb-2 text-gray-800">
                {faq.question}
              </h3>
              <p className="text-gray-600">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-8 p-4 bg-blue-50 rounded-lg">
          <p className="text-blue-800">
            <strong>Still have questions?</strong> Contact our support team at support@estore.com 
            or call (555) 123-4567. We're here to help!
          </p>
        </div>
      </div>
    </div>
  );
}