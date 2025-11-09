import { Button } from "./ui/button";
import { Star } from "lucide-react";
import heroImage from "@assets/hero-beauty.jpg";

const Hero = () => {
  return (
  <section className="relative min-h-screen flex items-center pt-20 pb-8 bg-[hsl(var(--color-bg))] text-[hsl(var(--color-text))]">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          {/* Content */}
          <div className="space-y-6 lg:space-y-8">
            <div className="space-y-4">
              <p className="text-[hsl(var(--color-primary))] font-medium tracking-wide uppercase text-xs sm:text-sm">
                L'artisane de votre beauté
              </p>
              <h1 className="font-elegant hero-responsive font-bold leading-tight text-[hsl(var(--color-text))]">
                Une Approche
                <span className="block bg-[linear-gradient(90deg,hsl(var(--color-primary))_0%,hsl(var(--color-primary-hover))_50%,hsl(var(--color-primary))_100%)] bg-clip-text text-transparent">
                  Unique
                </span>
              </h1>
              <p className="text-base sm:text-lg leading-relaxed max-w-lg text-[hsl(var(--color-text-muted))]">
                Passionnée par l'art du maquillage et la transmission, je vous accompagne avec 
                bienveillance pour révéler votre beauté naturelle et développer votre confiance.
              </p>
            </div>

            {/* Rating */}
            <div className="flex items-center space-x-2">
              <div className="flex space-x-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-primary text-primary" />
                ))}
              </div>
              <span className="text-[hsl(var(--color-text-muted))]">4.9/5 • 120+ clientes satisfaites</span>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <Button 
                size="lg" 
                className="btn luxury-shadow text-sm sm:text-base font-medium"
                onClick={() => document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' })}
              >
                Découvrir mes services
              </Button>
              <Button 
                variant="outline" 
                size="lg" 
                className="btn-outline elegant-shadow text-sm sm:text-base font-medium"
                onClick={() => document.getElementById('gallery')?.scrollIntoView({ behavior: 'smooth' })}
              >
                Voir la galerie
              </Button>
            </div>

            {/* Decorative Line */}
            <div className="flex items-center space-x-4 pt-8">
              <div className="h-px w-16 bg-[hsl(var(--color-primary))]"></div>
              <Star className="w-4 h-4 text-[hsl(var(--color-primary))]" />
              <div className="h-px w-16 bg-[hsl(var(--color-primary))]"></div>
            </div>
          </div>

          {/* Image */}
          <div className="relative">
            <div className="relative overflow-hidden rounded-3xl luxury-shadow hover:scale-105 transition-transform duration-300 bg-[hsl(var(--color-surface))]">
              <img
                src={heroImage.src}
                alt="Neill Beauty - Maquillage professionnel"
                className="w-full h-[400px] sm:h-[500px] lg:h-[600px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
            </div>
            
            {/* Floating Badge */}
            <div className="absolute -top-4 -right-4 sm:-top-6 sm:-right-6 backdrop-blur-md rounded-full p-4 sm:p-6 elegant-shadow animate-bounce bg-[hsl(var(--color-surface))] text-[hsl(var(--color-text))]">
              <div className="text-center">
                <p className="font-elegant text-xl sm:text-2xl font-bold text-[hsl(var(--color-primary))]">15+</p>
                <p className="text-xs sm:text-sm text-[hsl(var(--color-text-muted))]">Années d'expérience</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;