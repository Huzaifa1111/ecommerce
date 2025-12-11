export default function Cookies() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Cookie Policy</h1>
      
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="space-y-6">
          <section>
            <h2 className="text-xl font-semibold mb-3">What Are Cookies</h2>
            <p className="text-gray-700">
              Cookies are small text files stored on your device when you visit our website. 
              They help us provide you with a better shopping experience.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">How We Use Cookies</h2>
            <ul className="list-disc list-inside space-y-2 text-gray-700">
              <li>Remember your login session</li>
              <li>Save items in your shopping cart</li>
              <li>Understand how you use our site</li>
              <li>Personalize your experience</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">Managing Cookies</h2>
            <p className="text-gray-700">
              You can control cookies through your browser settings. However, disabling cookies 
              may affect your ability to use certain features of our website.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}