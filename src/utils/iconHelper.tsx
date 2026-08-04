import React from 'react';
import { 
  Smartphone, 
  Shirt, 
  Home, 
  HardHat, 
  Car, 
  ShoppingBag, 
  HeartPulse, 
  Sprout, 
  Zap, 
  Bed, 
  Utensils, 
  Footprints, 
  Watch, 
  Tv, 
  Laptop, 
  Headphones, 
  Sun, 
  Wrench, 
  Sparkles, 
  Layers,
  User,
  GlassWater
} from 'lucide-react';

export type IconProps = React.SVGProps<SVGSVGElement> & {
  className?: string;
  size?: number | string;
};

export const renderCategoryIcon = (iconName?: string, props: IconProps = { className: "w-5 h-5" }) => {
  switch (iconName) {
    case 'Smartphone':
      return <Smartphone {...props} />;
    case 'Shirt':
      return <Shirt {...props} />;
    case 'Home':
      return <Home {...props} />;
    case 'HardHat':
      return <HardHat {...props} />;
    case 'Car':
      return <Car {...props} />;
    case 'ShoppingBag':
      return <ShoppingBag {...props} />;
    case 'HeartPulse':
      return <HeartPulse {...props} />;
    case 'Sprout':
      return <Sprout {...props} />;
    case 'Zap':
      return <Zap {...props} />;
    case 'Bed':
      return <Bed {...props} />;
    case 'Utensils':
      return <Utensils {...props} />;
    case 'Footprints':
      return <Footprints {...props} />;
    case 'Watch':
      return <Watch {...props} />;
    case 'Tv':
      return <Tv {...props} />;
    case 'Laptop':
      return <Laptop {...props} />;
    case 'Headphones':
      return <Headphones {...props} />;
    case 'Sun':
      return <Sun {...props} />;
    case 'Wrench':
      return <Wrench {...props} />;
    case 'Sparkles':
      return <Sparkles {...props} />;
    case 'User':
      return <User {...props} />;
    case 'GlassWater':
      return <GlassWater {...props} />;
    default:
      return <Layers {...props} />;
  }
};
