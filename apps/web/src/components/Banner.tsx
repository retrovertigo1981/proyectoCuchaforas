import { Link } from 'react-router';
import { Navbar } from '@/components/Navbar';
import logoNegro from '@/assets/img/cuchaforas_logo_negro.svg';

interface BannerProps {
  /**
   * `image`: banda con la imagen del home (vistas internas).
   * `overlay`: solo menú + logo, sin banda, para páginas con hero propio.
   */
  variant?: 'image' | 'overlay';
}

export const Banner = ({ variant = 'image' }: BannerProps) => {
  if (variant === 'overlay') {
    return (
      <div className="absolute inset-x-0 top-0 z-50">
        <Navbar />
        <Link to="/">
          <img
            src={logoNegro}
            alt="Logo Cucháforas"
            className="absolute top-11 ml-4 h-20 w-20 rounded-full sm:ml-10"
          />
        </Link>
      </div>
    );
  }

  return (
    <div className="relative h-40 w-full overflow-hidden">
      {/* Fondo propio del proyecto (imagen del home) */}
      <div
        className="absolute inset-0 z-20 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: 'url(/cuchaforas_home_image.webp)',
          filter: 'brightness(0.7)',
        }}
      />

      {/* Degradado para el menú (derecha) y leve oscurecimiento superior */}
      <div
        className="absolute inset-0 z-30 bg-gradient-to-l from-black/60 via-black/10 to-transparent"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 z-30 bg-gradient-to-b from-black/20 via-transparent to-transparent"
        aria-hidden="true"
      />

      {/* Navbar y logo por encima */}
      <div className="relative z-50">
        <Navbar />
        <Link to="/">
          <img
            src={logoNegro}
            alt="Logo Cucháforas"
            className="absolute top-11 ml-4 h-20 w-20 rounded-full sm:ml-10"
          />
        </Link>
      </div>
    </div>
  );
};
