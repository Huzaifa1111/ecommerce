    // components/checkout/CheckoutForm.js or your checkout page
const handleCheckout = async () => {
  try {
    const response = await fetch('/api/checkout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        shippingAddress: {
          firstName: 'John',
          lastName: 'Doe',
          address: '123 Main St',
          city: 'New York',
          state: 'NY',
          zipCode: '10001',
          country: 'US'
        },
        paymentMethod: 'card'
      }),
    });

    // Check if response is OK before parsing JSON
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Server error:', errorText);
      throw new Error(`Checkout failed: ${response.status}`);
    }

    const data = await response.json();
    
    if (data.success) {
      // Handle successful checkout
      console.log('Checkout successful:', data.order);
      if (data.clientSecret) {
        // Handle Stripe payment
      }
    } else {
      throw new Error(data.error);
    }
    
  } catch (error) {
    console.error('Checkout error:', error);
    alert('Checkout failed: ' + error.message);
  }
};