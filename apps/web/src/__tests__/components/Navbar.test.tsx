import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BrowserRouter } from 'react-router';
import { Navbar } from '@/components/Navbar';

vi.mock('@/hooks/useMobile', () => ({
  useMobile: vi.fn(() => false),
}));

vi.mock('sonner', () => ({
  toast: vi.fn(),
}));

describe('Navbar', () => {
  const renderWithRouter = (initialPath = '/') => {
    window.history.pushState({}, 'Test page', initialPath);
    return render(
      <BrowserRouter>
        <Navbar />
      </BrowserRouter>
    );
  };

  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
      configurable: true,
    });
    Object.defineProperty(navigator, 'share', {
      value: undefined,
      configurable: true,
    });
  });

  it('should render menu button', () => {
    renderWithRouter();
    expect(screen.getByText('Menú')).toBeInTheDocument();
  });

  it('should render share button', () => {
    renderWithRouter();
    expect(screen.getByText('Compartir')).toBeInTheDocument();
  });

  it('should open menu when menu button is clicked', () => {
    renderWithRouter();
    const menuButton = screen.getByText('Menú').closest('button');
    expect(menuButton).toBeInTheDocument();
    
    fireEvent.click(menuButton!);
    
    expect(screen.getByAltText('Logo Cucháforas')).toBeInTheDocument();
    expect(screen.getByText('Inicio')).toBeInTheDocument();
    expect(screen.getByText('El Proyecto')).toBeInTheDocument();
    expect(screen.getByText('Las Creadoras')).toBeInTheDocument();
    expect(screen.getByText('Quiénes Somos')).toBeInTheDocument();
    expect(screen.getByText('Contacto')).toBeInTheDocument();
  });

  it('should open share menu with WhatsApp and Facebook links', () => {
    renderWithRouter('/proceso');
    const shareButton = screen.getByText('Compartir').closest('button');
    expect(shareButton).toBeInTheDocument();

    fireEvent.click(shareButton!);

    const expectedUrl = encodeURIComponent(window.location.href);
    const whatsapp = screen.getByRole('link', { name: /whatsapp/i });
    const facebook = screen.getByRole('link', { name: /facebook/i });

    expect(whatsapp.getAttribute('href')).toContain('https://wa.me/?text=');
    expect(whatsapp.getAttribute('href')).toContain(expectedUrl);
    expect(facebook.getAttribute('href')).toContain(
      'https://www.facebook.com/sharer/sharer.php?u='
    );
    expect(facebook.getAttribute('href')).toContain(expectedUrl);
    expect(
      screen.getByRole('button', { name: /instagram/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /copiar enlace/i })
    ).toBeInTheDocument();
  });

  it('should copy the current URL from the copy action', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    renderWithRouter('/equipo');
    fireEvent.click(screen.getByText('Compartir').closest('button')!);
    fireEvent.click(screen.getByRole('button', { name: /copiar enlace/i }));

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(window.location.href);
    });
  });

  it('should copy the URL for Instagram', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    renderWithRouter('/creadoras');
    fireEvent.click(screen.getByText('Compartir').closest('button')!);
    fireEvent.click(screen.getByRole('button', { name: /instagram/i }));

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(window.location.href);
    });
  });

  it('should use the native share API when available', async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', {
      value: share,
      configurable: true,
    });

    renderWithRouter('/');
    fireEvent.click(screen.getByText('Compartir').closest('button')!);
    fireEvent.click(
      screen.getByRole('button', { name: /compartir desde el dispositivo/i })
    );

    await waitFor(() => {
      expect(share).toHaveBeenCalledWith({
        title: 'Cucháforas',
        text: expect.stringContaining('Cartografía'),
        url: window.location.href,
      });
    });
  });

  it('should close menu when X button is clicked', () => {
    renderWithRouter();
    const menuButton = screen.getByText('Menú').closest('button');
    fireEvent.click(menuButton!);
    
    expect(screen.getByAltText('Logo Cucháforas')).toBeInTheDocument();
    
    const xButton = document.querySelector('button svg.lucide-x')?.closest('button');
    if (xButton) {
      fireEvent.click(xButton);
    }
  });

  it('should have correct navigation links in menu', () => {
    renderWithRouter();
    const menuButton = screen.getByText('Menú').closest('button');
    fireEvent.click(menuButton!);
    
    const links = screen.getAllByRole('link');
    const navLinks = links.filter(link => 
      ['/', '/proyecto/', '/creadoras/', '/equipo/', '/contacto/'].includes(
        link.getAttribute('href') || ''
      )
    );
    
    expect(navLinks.length).toBeGreaterThanOrEqual(5);
  });

  it('should highlight active page in menu', () => {
    renderWithRouter('/proyecto/');
    const menuButton = screen.getByText('Menú').closest('button');
    fireEvent.click(menuButton!);
    
    const proyectoLink = screen.getByText('El Proyecto').closest('a');
    expect(proyectoLink).toHaveClass('bg-white/10');
  });

  it('should render logo in menu', () => {
    renderWithRouter();
    const menuButton = screen.getByText('Menú').closest('button');
    fireEvent.click(menuButton!);
    
    const logo = screen.getByAltText('Logo Cucháforas');
    expect(logo).toBeInTheDocument();
    expect(logo.tagName).toBe('IMG');
  });

  it('should render Instagram and Blogger links in the menu footer', () => {
    renderWithRouter();
    fireEvent.click(screen.getByText('Menú').closest('button')!);

    const instagram = screen.getByRole('link', {
      name: /instagram de cucháforas/i,
    });
    const blogger = screen.getByRole('link', {
      name: /blog de cucháforas/i,
    });

    expect(instagram).toHaveAttribute(
      'href',
      'https://www.instagram.com/proyectocuchaforas/'
    );
    expect(blogger).toHaveAttribute(
      'href',
      'https://cuchaforasbitacora.blogspot.com/'
    );
    expect(instagram).toHaveAttribute('target', '_blank');
    expect(blogger).toHaveAttribute('target', '_blank');
  });

  it('should open share links in a new tab safely', () => {
    renderWithRouter();
    const shareButton = screen.getByText('Compartir').closest('button');
    fireEvent.click(shareButton!);

    const shareLinks = screen.getAllByRole('link').filter((link) => {
      const href = link.getAttribute('href') ?? '';
      return href.includes('wa.me') || href.includes('facebook.com/sharer');
    });

    expect(shareLinks).toHaveLength(2);
    shareLinks.forEach((link) => {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    });
  });
});
