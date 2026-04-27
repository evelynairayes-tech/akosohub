import { WebsiteElement, ThemeConfig, SEOConfig } from '../types';

export interface WebsiteTheme {
  id: string;
  name: string;
  businessType: string;
  description: string;
  price: number;
  category: 'website_theme';
  config: {
    elements: WebsiteElement[];
    theme: ThemeConfig;
    seo: SEOConfig;
  };
}

export const WEBSITE_THEMES: WebsiteTheme[] = [
  {
    id: 'theme-solar',
    name: 'Solar Pro',
    businessType: 'Solar Energy',
    description: 'A clean, high-converting landing page for solar installation services.',
    price: 25000,
    category: 'website_theme',
    config: {
      theme: {
        primaryColor: '#22c55e',
        secondaryColor: '#0f172a',
        fontFamily: 'Inter',
        borderRadius: '12px'
      },
      seo: {
        title: 'Solar Pro - Sustainable Energy Solutions',
        description: 'Switch to clean energy today with our professional solar installation services.',
        keywords: 'solar, energy, green, sustainable'
      },
      elements: [
        { id: 'nav-1', type: 'navbar', content: 'SolarPro' },
        { id: 'hero-1', type: 'hero', content: 'Power Your Home with the Sun' },
        { id: 'feat-1', type: 'features', content: 'Why Choose Solar?' },
        { id: 'contact-1', type: 'contact_form', content: 'Get a Free Quote' },
        { id: 'foot-1', type: 'footer', content: '© 2026 SolarPro Energy' }
      ]
    }
  },
  {
    id: 'theme-law',
    name: 'Justice & Co',
    businessType: 'Law Firm',
    description: 'Professional and trustworthy theme for legal practices.',
    price: 45000,
    category: 'website_theme',
    config: {
      theme: {
        primaryColor: '#1e3a8a',
        secondaryColor: '#b45309',
        fontFamily: 'Playfair Display',
        borderRadius: '4px'
      },
      seo: {
        title: 'Justice & Co - Expert Legal Representation',
        description: 'Dedicated to protecting your rights with integrity and excellence.',
        keywords: 'lawyer, legal, justice, attorney'
      },
      elements: [
        { id: 'nav-1', type: 'navbar', content: 'Justice & Co' },
        { id: 'hero-1', type: 'hero', content: 'Your Trusted Legal Partners' },
        { id: 'text-1', type: 'text', content: 'With over 20 years of experience, we provide expert legal advice across all sectors.' },
        { id: 'feat-1', type: 'features', content: 'Our Practice Areas' },
        { id: 'foot-1', type: 'footer', content: '© 2026 Justice & Co Law Firm' }
      ]
    }
  },
  {
    id: 'theme-medical',
    name: 'HealthFirst',
    businessType: 'Medical Clinic',
    description: 'Clean and accessible theme for healthcare providers.',
    price: 35000,
    category: 'website_theme',
    config: {
      theme: {
        primaryColor: '#0ea5e9',
        secondaryColor: '#f8fafc',
        fontFamily: 'Inter',
        borderRadius: '16px'
      },
      seo: {
        title: 'HealthFirst Clinic - Compassionate Care',
        description: 'Modern healthcare services for you and your family.',
        keywords: 'clinic, doctor, health, medical'
      },
      elements: [
        { id: 'nav-1', type: 'navbar', content: 'HealthFirst' },
        { id: 'hero-1', type: 'hero', content: 'Modern Care for Modern Life' },
        { id: 'feat-1', type: 'features', content: 'Our Specialized Services' },
        { id: 'contact-1', type: 'contact_form', content: 'Book an Appointment' },
        { id: 'foot-1', type: 'footer', content: '© 2026 HealthFirst Medical Group' }
      ]
    }
  },
  {
    id: 'theme-restaurant',
    name: 'Gourmet Kitchen',
    businessType: 'Restaurant',
    description: 'Warm and appetizing theme for dining establishments.',
    price: 20000,
    category: 'website_theme',
    config: {
      theme: {
        primaryColor: '#ea580c',
        secondaryColor: '#1c1917',
        fontFamily: 'Space Grotesk',
        borderRadius: '24px'
      },
      seo: {
        title: 'Gourmet Kitchen - Authentic Flavors',
        description: 'Experience the finest local ingredients prepared with passion.',
        keywords: 'restaurant, food, dining, gourmet'
      },
      elements: [
        { id: 'nav-1', type: 'navbar', content: 'Gourmet' },
        { id: 'hero-1', type: 'hero', content: 'A Symphony of Flavors' },
        { id: 'text-1', type: 'text', content: 'Open daily for lunch and dinner. Join us for an unforgettable culinary journey.' },
        { id: 'feat-1', type: 'features', content: 'Today\'s Specials' },
        { id: 'foot-1', type: 'footer', content: '© 2026 Gourmet Kitchen' }
      ]
    }
  },
  {
    id: 'theme-realestate',
    name: 'EstateMaster',
    businessType: 'Real Estate',
    description: 'Modern and high-impact theme for property listings.',
    price: 40000,
    category: 'website_theme',
    config: {
      theme: {
        primaryColor: '#0f172a',
        secondaryColor: '#22c55e',
        fontFamily: 'Inter',
        borderRadius: '8px'
      },
      seo: {
        title: 'EstateMaster - Find Your Dream Home',
        description: 'Premium real estate services for buyers and sellers.',
        keywords: 'real estate, property, home, apartment'
      },
      elements: [
        { id: 'nav-1', type: 'navbar', content: 'EstateMaster' },
        { id: 'hero-1', type: 'hero', content: 'Discover Your Perfect Space' },
        { id: 'feat-1', type: 'features', content: 'Featured Properties' },
        { id: 'contact-1', type: 'contact_form', content: 'Contact an Agent' },
        { id: 'foot-1', type: 'footer', content: '© 2026 EstateMaster Realty' }
      ]
    }
  },
  {
    id: 'theme-gym',
    name: 'IronPulse',
    businessType: 'Gym & Fitness',
    description: 'High-energy theme for fitness centers and personal trainers.',
    price: 15000,
    category: 'website_theme',
    config: {
      theme: {
        primaryColor: '#bef264',
        secondaryColor: '#000000',
        fontFamily: 'Inter',
        borderRadius: '0px'
      },
      seo: {
        title: 'IronPulse Gym - Push Your Limits',
        description: 'State-of-the-art equipment and expert coaching to reach your goals.',
        keywords: 'gym, fitness, workout, training'
      },
      elements: [
        { id: 'nav-1', type: 'navbar', content: 'IRONPULSE' },
        { id: 'hero-1', type: 'hero', content: 'NO EXCUSES. JUST RESULTS.' },
        { id: 'feat-1', type: 'features', content: 'Training Programs' },
        { id: 'button-1', type: 'button', content: 'Join Now' },
        { id: 'foot-1', type: 'footer', content: '© 2026 IronPulse Fitness' }
      ]
    }
  },
  {
    id: 'theme-ecommerce',
    name: 'ShopFlow',
    businessType: 'E-commerce',
    description: 'Minimalist and product-focused theme for online stores.',
    price: 50000,
    category: 'website_theme',
    config: {
      theme: {
        primaryColor: '#000000',
        secondaryColor: '#ffffff',
        fontFamily: 'Inter',
        borderRadius: '12px'
      },
      seo: {
        title: 'ShopFlow - Premium Lifestyle Goods',
        description: 'Curated collection of high-quality products delivered to your door.',
        keywords: 'shop, ecommerce, store, fashion'
      },
      elements: [
        { id: 'nav-1', type: 'navbar', content: 'ShopFlow' },
        { id: 'hero-1', type: 'hero', content: 'Elevate Your Everyday' },
        { id: 'feat-1', type: 'features', content: 'New Arrivals' },
        { id: 'text-1', type: 'text', content: 'Free shipping on all orders over ₦50,000.' },
        { id: 'foot-1', type: 'footer', content: '© 2026 ShopFlow Store' }
      ]
    }
  },
  {
    id: 'theme-consulting',
    name: 'Stratega',
    businessType: 'Consulting',
    description: 'Sleek and professional theme for business consultants.',
    price: 30000,
    category: 'website_theme',
    config: {
      theme: {
        primaryColor: '#334155',
        secondaryColor: '#f1f5f9',
        fontFamily: 'Inter',
        borderRadius: '4px'
      },
      seo: {
        title: 'Stratega Consulting - Driving Growth',
        description: 'Data-driven strategies to scale your business efficiently.',
        keywords: 'consulting, business, strategy, growth'
      },
      elements: [
        { id: 'nav-1', type: 'navbar', content: 'Stratega' },
        { id: 'hero-1', type: 'hero', content: 'Strategy for the Digital Age' },
        { id: 'feat-1', type: 'features', content: 'Our Expertise' },
        { id: 'contact-1', type: 'contact_form', content: 'Schedule a Discovery Call' },
        { id: 'foot-1', type: 'footer', content: '© 2026 Stratega Group' }
      ]
    }
  },
  {
    id: 'theme-education',
    name: 'BrightPath',
    businessType: 'Education',
    description: 'Friendly and informative theme for schools and learning centers.',
    price: 25000,
    category: 'website_theme',
    config: {
      theme: {
        primaryColor: '#2563eb',
        secondaryColor: '#facc15',
        fontFamily: 'Inter',
        borderRadius: '20px'
      },
      seo: {
        title: 'BrightPath Academy - Empowering Minds',
        description: 'Quality education for a brighter future.',
        keywords: 'school, education, learning, academy'
      },
      elements: [
        { id: 'nav-1', type: 'navbar', content: 'BrightPath' },
        { id: 'hero-1', type: 'hero', content: 'Where Learning Begins' },
        { id: 'feat-1', type: 'features', content: 'Our Programs' },
        { id: 'text-1', type: 'text', content: 'Enrollment now open for the 2026 academic year.' },
        { id: 'foot-1', type: 'footer', content: '© 2026 BrightPath Academy' }
      ]
    }
  },
  {
    id: 'theme-photography',
    name: 'LensCraft',
    businessType: 'Photography',
    description: 'Dark, immersive theme for visual storytellers.',
    price: 18000,
    category: 'website_theme',
    config: {
      theme: {
        primaryColor: '#ffffff',
        secondaryColor: '#0a0a0a',
        fontFamily: 'Inter',
        borderRadius: '0px'
      },
      seo: {
        title: 'LensCraft Photography - Capturing Moments',
        description: 'Professional photography services for weddings, portraits, and events.',
        keywords: 'photography, photos, wedding, portrait'
      },
      elements: [
        { id: 'nav-1', type: 'navbar', content: 'LENSCRAFT' },
        { id: 'hero-1', type: 'hero', content: 'Stories Told Through Light' },
        { id: 'image-1', type: 'image', content: 'Portfolio' },
        { id: 'feat-1', type: 'features', content: 'Services' },
        { id: 'foot-1', type: 'footer', content: '© 2026 LensCraft Studio' }
      ]
    }
  },
  {
    id: 'theme-construction',
    name: 'BuildStrong',
    businessType: 'Construction',
    description: 'Industrial and robust theme for construction companies.',
    price: 35000,
    category: 'website_theme',
    config: {
      theme: {
        primaryColor: '#f59e0b',
        secondaryColor: '#1e293b',
        fontFamily: 'Inter',
        borderRadius: '4px'
      },
      seo: {
        title: 'BuildStrong - Quality Construction',
        description: 'Building the infrastructure of tomorrow with precision.',
        keywords: 'construction, building, contractor, engineering'
      },
      elements: [
        { id: 'nav-1', type: 'navbar', content: 'BuildStrong' },
        { id: 'hero-1', type: 'hero', content: 'Built to Last' },
        { id: 'feat-1', type: 'features', content: 'Our Projects' },
        { id: 'contact-1', type: 'contact_form', content: 'Request a Bid' },
        { id: 'foot-1', type: 'footer', content: '© 2026 BuildStrong Construction' }
      ]
    }
  },
  {
    id: 'theme-beauty',
    name: 'GlowStudio',
    businessType: 'Beauty Salon',
    description: 'Elegant and soft theme for salons and spas.',
    price: 22000,
    category: 'website_theme',
    config: {
      theme: {
        primaryColor: '#f472b6',
        secondaryColor: '#fff1f2',
        fontFamily: 'Playfair Display',
        borderRadius: '32px'
      },
      seo: {
        title: 'GlowStudio - Your Beauty Sanctuary',
        description: 'Premium beauty treatments to make you look and feel your best.',
        keywords: 'salon, beauty, spa, hair'
      },
      elements: [
        { id: 'nav-1', type: 'navbar', content: 'GlowStudio' },
        { id: 'hero-1', type: 'hero', content: 'Radiate Confidence' },
        { id: 'feat-1', type: 'features', content: 'Treatments' },
        { id: 'contact-1', type: 'contact_form', content: 'Book Your Session' },
        { id: 'foot-1', type: 'footer', content: '© 2026 GlowStudio Beauty' }
      ]
    }
  },
  {
    id: 'theme-petcare',
    name: 'HappyPaws',
    businessType: 'Pet Care',
    description: 'Playful and warm theme for pet services.',
    price: 12000,
    category: 'website_theme',
    config: {
      theme: {
        primaryColor: '#fb923c',
        secondaryColor: '#fef3c7',
        fontFamily: 'Inter',
        borderRadius: '24px'
      },
      seo: {
        title: 'HappyPaws - Loving Care for Your Pets',
        description: 'Professional grooming, walking, and boarding services.',
        keywords: 'pets, dog, cat, grooming'
      },
      elements: [
        { id: 'nav-1', type: 'navbar', content: 'HappyPaws' },
        { id: 'hero-1', type: 'hero', content: 'Tail-Wagging Happiness' },
        { id: 'feat-1', type: 'features', content: 'Services' },
        { id: 'text-1', type: 'text', content: 'We treat your pets like family.' },
        { id: 'foot-1', type: 'footer', content: '© 2026 HappyPaws Pet Care' }
      ]
    }
  },
  {
    id: 'theme-logistics',
    name: 'SwiftLog',
    businessType: 'Logistics',
    description: 'Efficient and technical theme for transport companies.',
    price: 45000,
    category: 'website_theme',
    config: {
      theme: {
        primaryColor: '#dc2626',
        secondaryColor: '#f8fafc',
        fontFamily: 'JetBrains Mono',
        borderRadius: '8px'
      },
      seo: {
        title: 'SwiftLog - Global Logistics Solutions',
        description: 'Reliable transport and supply chain management.',
        keywords: 'logistics, shipping, transport, freight'
      },
      elements: [
        { id: 'nav-1', type: 'navbar', content: 'SwiftLog' },
        { id: 'hero-1', type: 'hero', content: 'Moving the World' },
        { id: 'feat-1', type: 'features', content: 'Our Network' },
        { id: 'contact-1', type: 'contact_form', content: 'Get a Shipping Quote' },
        { id: 'foot-1', type: 'footer', content: '© 2026 SwiftLog Global' }
      ]
    }
  },
  {
    id: 'theme-events',
    name: 'EventElite',
    businessType: 'Event Planning',
    description: 'Creative and elegant theme for event planners.',
    price: 28000,
    category: 'website_theme',
    config: {
      theme: {
        primaryColor: '#7c3aed',
        secondaryColor: '#faf5ff',
        fontFamily: 'Space Grotesk',
        borderRadius: '16px'
      },
      seo: {
        title: 'EventElite - Unforgettable Celebrations',
        description: 'Bespoke event planning for weddings, corporate events, and parties.',
        keywords: 'events, planning, wedding, party'
      },
      elements: [
        { id: 'nav-1', type: 'navbar', content: 'EventElite' },
        { id: 'hero-1', type: 'hero', content: 'Moments That Matter' },
        { id: 'feat-1', type: 'features', content: 'What We Do' },
        { id: 'contact-1', type: 'contact_form', content: 'Start Planning' },
        { id: 'foot-1', type: 'footer', content: '© 2026 EventElite Planning' }
      ]
    }
  }
];
