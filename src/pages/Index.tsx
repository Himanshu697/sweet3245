import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Candy, ShoppingBag, Shield, Sparkles, Loader2 } from 'lucide-react';

const Index = () => {
  const { user, isLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && user) {
      navigate('/dashboard');
    }
  }, [user, isLoading, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-sweet flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-sweet">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-20">
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-3 mb-6 animate-float">
            <div className="w-20 h-20 rounded-3xl bg-gradient-candy flex items-center justify-center shadow-candy">
              <Candy className="w-10 h-10 text-primary-foreground" />
            </div>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-display font-bold text-foreground mb-6 animate-fade-in">
            Sweet Shop
          </h1>
          
          <p className="text-xl text-muted-foreground mb-10 animate-fade-in" style={{ animationDelay: '0.1s' }}>
            Discover a world of delicious sweets, candies, and treats.
            Your one-stop shop for all things sweet!
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <Button variant="candy" size="xl" onClick={() => navigate('/auth')}>
              <ShoppingBag className="w-5 h-5" />
              Get Started
            </Button>
            <Button variant="outline" size="xl" onClick={() => navigate('/auth')}>
              Sign In
            </Button>
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mt-24">
          {[
            { icon: Candy, title: 'Wide Selection', desc: 'From chocolates to gummies, we have it all' },
            { icon: Shield, title: 'Premium Quality', desc: 'Only the finest ingredients in our sweets' },
            { icon: Sparkles, title: 'Fresh Daily', desc: 'Made fresh every day for the best taste' },
          ].map((feature, i) => (
            <div key={i} className="text-center p-6 rounded-2xl bg-card shadow-card animate-fade-in" style={{ animationDelay: `${0.3 + i * 0.1}s` }}>
              <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-candy flex items-center justify-center">
                <feature.icon className="w-7 h-7 text-primary-foreground" />
              </div>
              <h3 className="text-xl font-display font-semibold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Index;
