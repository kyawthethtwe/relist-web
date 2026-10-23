export interface FaqItem {
  question: string;
  answer: string;
}

export interface FaqCategory {
  category: string;
  icon: string;
  items: FaqItem[];
}

export const faqData: FaqCategory[] = [
  {
    category: "Buying",
    icon: "shopping-cart",
    items: [
      {
        question: "How do I purchase an item?",
        answer:
          "To purchase an item, open the product page, click 'Add to Cart', and proceed to checkout. You pay by card through Stripe; any other methods available to you are shown at checkout.",
      },
      {
        question: "Can I make an offer on an item?",
        answer:
          "Yes, on many items you can make an offer to the seller. Look for the 'Make an Offer' button on the product page. The seller can then accept, decline, or counter your offer.",
      },
      {
        question: "How can I be sure the item is as described?",
        answer:
          "Sellers must describe their items accurately and show real photos, including the item's condition grade. If an item arrives significantly different from its description, contact our support team with your order number and photos; we review each case and can issue a refund.",
      },
      {
        question: "What if the item I receive is damaged or not as described?",
        answer:
          "Contact our support team as soon as you can, with your order number and photos of the problem. We review each case individually and, where it's justified, refund your payment to your card.",
      },
      {
        question: "Can I cancel my order?",
        answer:
          "Yes, until the seller marks your item as shipped. Open the order in Purchases and choose Cancel order, or Cancel item to cancel one item from a larger order; what you paid for it is refunded to your card. If a seller hasn't shipped within 7 days of your payment, the item is cancelled and refunded automatically. Once an item has shipped it can't be cancelled; contact our support team and we'll review your case.",
      },
    ],
  },
  {
    category: "Selling",
    icon: "tag",
    items: [
      {
        question: "How do I list an item for sale?",
        answer:
          "To list an item, click on the 'Sell' button in the navigation bar, then fill out the listing form with details about your item including title, description, condition, price, and photos. Once submitted, your listing will be reviewed and published.",
      },
      {
        question: "What fees are associated with selling?",
        answer:
          "Relist keeps a 5% commission on the sale price of each item you sell. There are no listing fees, no subscription fees and no separate card-processing fee for sellers.",
      },
      {
        question: "How do I price my items?",
        answer:
          "We recommend researching similar items on our platform to get an idea of market value. Consider factors like the item's condition, original retail price, age, and demand. You can also use our 'Price Suggestion' tool for guidance.",
      },
      {
        question: "How do I ship items to buyers?",
        answer:
          "After a sale, you'll receive the buyer's shipping information. You can choose to use our integrated shipping labels (with discounted rates) or arrange shipping on your own. Be sure to add tracking information to the order and ship within the timeframe specified in your listing.",
      },
      {
        question: "When do I get paid for my sales?",
        answer:
          "Relist arranges your payout, minus the 5% commission, after the order has been delivered. Your sales dashboard shows the amount you'll receive for each sale.",
      },
    ],
  },
  {
    category: "Payments",
    icon: "credit-card",
    items: [
      {
        question: "What payment methods are accepted?",
        answer:
          "Payments are processed by Stripe. You can pay by credit or debit card, and checkout shows any other methods Stripe offers for your account and region.",
      },
      {
        question: "Is it safe to use my credit card on your platform?",
        answer:
          "Yes. Your card details are entered into Stripe's secure payment form and go straight to Stripe; they never reach or get stored on Relist's servers.",
      },
      {
        question: "Can I use multiple payment methods for a single purchase?",
        answer: "No, each order is paid with a single payment method.",
      },
      {
        question: "When am I charged for my purchase?",
        answer:
          "You're charged when you pay at checkout. If the order is cancelled before it ships, the full amount is refunded to your card; refunds usually take 5–10 business days to appear.",
      },
      {
        question: "Do you offer installment payment options?",
        answer: "Not at the moment. Each order is paid in full at checkout.",
      },
    ],
  },
  {
    category: "Shipping",
    icon: "truck",
    items: [
      {
        question: "How much does shipping cost?",
        answer:
          "Shipping costs vary based on the item's size, weight, and your location. Each listing displays the estimated shipping cost before you checkout. Some sellers offer free shipping or local pickup options.",
      },
      {
        question: "How long will it take to receive my order?",
        answer:
          "Delivery times depend on the seller's processing time (typically 1-3 business days) and the shipping method selected. Standard shipping usually takes 3-7 business days after processing. Expedited options may be available at checkout.",
      },
      {
        question: "Do you ship internationally?",
        answer:
          "Yes, we support international shipping to most countries. International shipping costs and delivery times will be calculated at checkout. Please note that you may be responsible for import duties and taxes for international orders.",
      },
      {
        question: "Can I track my order?",
        answer:
          "Yes, once your order ships, you'll receive a confirmation email with tracking information. You can also view tracking details in your order history on your account dashboard.",
      },
      {
        question: "What if my package is lost or stolen?",
        answer:
          "If your tracking information shows the package was delivered but you haven't received it, please check with neighbors and your local delivery office. If you believe the package was stolen, contact our support team within 48 hours of the delivery date.",
      },
    ],
  },
  {
    category: "Account & Security",
    icon: "shield",
    items: [
      {
        question: "How do I create an account?",
        answer:
          "Click the 'Sign Up' button in the top right corner of the homepage. You can register using your email address, or through Google, Facebook, or Apple accounts. Follow the prompts to complete your profile setup.",
      },
      {
        question: "How can I reset my password?",
        answer:
          "Click on 'Login', then select 'Forgot Password'. Enter the email address associated with your account, and we'll send you a password reset link. For security reasons, this link expires after 24 hours.",
      },
      {
        question: "How is my personal information protected?",
        answer:
          "We use industry-standard encryption and security measures to protect your data. We never share your personal information with third parties without your consent. For more details, please review our Privacy Policy.",
      },
      {
        question: "Can I have multiple accounts?",
        answer:
          "Our terms of service allow one account per person. Multiple accounts may be flagged and suspended. If you need to manage both personal and business sales, please contact our support team for assistance.",
      },
      {
        question: "How do I delete my account?",
        answer:
          "To delete your account, go to Account Settings, scroll to the bottom, and click 'Delete Account'. Note that this action is permanent and will remove all your data, including listing history and reviews.",
      },
    ],
  },
];
