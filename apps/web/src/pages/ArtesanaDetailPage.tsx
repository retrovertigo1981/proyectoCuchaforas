import { Navigate, useNavigate, useParams } from 'react-router';
import { ArtesanaDetail } from '@/components/ArtesanaDetail';

export default function ArtesanaDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  if (!slug) {
    return <Navigate to="/creadoras/" replace />;
  }

  return (
    <ArtesanaDetail
      artesanaId={slug}
      onBack={() => navigate('/creadoras/')}
    />
  );
}
