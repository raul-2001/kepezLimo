import { AuthProvider } from './contexts/AuthContext';
import { GoogleMapsProvider } from './context/GoogleMapsContext';
import { Navigation } from './components/Navigation';
import { Hero } from './components/Hero';
import { HowItWorks } from './components/HowItWorks';
import { Services } from './components/Services';
import { Fleet } from './components/Fleet';
import { About } from './components/About';
import { Reviews } from './components/Reviews';
import { Contact } from './components/Contact';
import { CTA } from './components/CTA';
import { Footer } from './components/Footer';
import { ViewBookingsButton } from './components/ViewBookingsButton';
import { AdminDashboardButton } from './components/AdminDashboardButton';

export default function App() {
  return (
    <AuthProvider>
      <GoogleMapsProvider>
        <div className="min-h-screen">
          <Navigation />
          <main>
            <Hero />
            <HowItWorks />
            <Services />
            <Fleet />
            <About />
            <Reviews />
            <Contact />
            <CTA />
          </main>
          <Footer />
          <ViewBookingsButton />
          <AdminDashboardButton />
        </div>
      </GoogleMapsProvider>
    </AuthProvider>
  );
}