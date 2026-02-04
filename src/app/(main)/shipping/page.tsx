export const Shipping = () => {
  return (
    <div className="py-16">
      <h1 className="text-4xl font-bold mb-8 text-center">
        Shipping Information
      </h1>
      <div className="max-w-3xl mx-auto text-lg space-y-6">
        <p>
          At SHE Market, we are committed to providing eco-friendly shipping
          options to minimize our environmental impact. We partner with carriers
          that prioritize sustainability and use recyclable packaging materials.
        </p>
        <h2 className="text-2xl font-semibold mt-8">Shipping Options</h2>
        <ul className="list-disc list-inside space-y-2">
          <li>
            <strong>Standard Shipping:</strong> Delivered within 5-7 business
            days using eco-friendly packaging.
          </li>
          <li>
            <strong>Express Shipping:</strong> Delivered within 2-3 business
            days with a focus on reducing carbon emissions.
          </li>
          <li>
            <strong>Local Pickup:</strong> Choose to pick up your order from
            designated eco-friendly locations to reduce shipping emissions.
          </li>
        </ul>
        <h2 className="text-2xl font-semibold mt-8">Shipping Rates</h2>
        <p>
          Shipping rates are calculated based on the weight and dimensions of
          your order, as well as the selected shipping method. We offer free
          standard shipping on orders over $50.
        </p>
        <h2 className="text-2xl font-semibold mt-8">Tracking Your Order</h2>
        <p>
          Once your order has been shipped, you will receive a tracking number
          via email. You can use this number to monitor the status of your
          shipment through our carrier's website.
        </p>
        <h2 className="text-2xl font-semibold mt-8">International Shipping</h2>
        <p>
          We currently do not offer international shipping. We are exploring
          options to expand our eco-friendly shipping services globally in the
          future.
        </p>
        <h2 className="text-2xl font-semibold mt-8">Contact Us</h2>
        <p>
          If you have any questions or concerns about our shipping policies,
          please feel free to contact our customer support team at
          <a href="mailto:example@example.com">example@example.com</a>.
        </p>
      </div>
    </div>
  );
};

export default Shipping;
