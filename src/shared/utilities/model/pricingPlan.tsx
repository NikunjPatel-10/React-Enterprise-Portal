export interface PricingFeature {
    name: string;
    monthly: string | number | boolean;
    quarterly: string | number | boolean;
    yearly: string | number | boolean;
  }
  
    export const defaultFeatures: PricingFeature[] = [
      {
        name: "Base cost per user",
        monthly: "₹5000",
        quarterly: "₹4200",
        yearly: "₹4200"
      },
      {
        name: "Discounts applied",
        monthly: "-",
        quarterly: "5%",
        yearly: "10%"
      },
      {
        name: "Free trial included",
        monthly: "15 days",
        quarterly: "15 days",
        yearly: "15 days"
      },
      {
        name: "Access to all features",
        monthly: "Yes",
        quarterly: "Yes",
        yearly: "Yes"
      },
      {
        name: "Priority Support",
        monthly: "Premium",
        quarterly: "Premium",
        yearly: "Premium"
      },
      {
        name: "Data export & Backup",
        monthly: "Daily backup",
        quarterly: "Daily backup",
        yearly: "Daily backup"
      },
      {
        name: "Feature Upgrades",
        monthly: "Early access to new features",
        quarterly: "Early access to new features",
        yearly: "Early access to new features"
      },
      {
        name: "Customization Options",
        monthly: "Limited",
        quarterly: "Partial",
        yearly: "Full customization"
      },
      {
        name: "Cancellation Policy",
        monthly: "Low cancellation fees",
        quarterly: "Low cancellation fees",
        yearly: "Low cancellation fees"
      },
      {
        name: "Auto-Renewal",
        monthly: "Yes",
        quarterly: "Yes",
        yearly: "Yes"
      },
      {
        name: "Best For",
        monthly: "Small Teams & Startups",
        quarterly: "Growing Businesses",
        yearly: "Large Enterprises & Cost-Savers"
      }
    ];
  
  export const planHeaders = {
    monthly: {
      title: "Monthly",
      price: "₹50,000",
      subtext: "Per month (Paying Monthly)"
    },
    quarterly: {
      title: "Quarterly",
      price: "₹48,000",
      subtext: "Per month (Paying Quarterly)"
    },
    yearly: {
      title: "Yearly",
      price: "₹42,000",
      subtext: "Per month (Paying Annually)",
      recommended: true
    }
  };