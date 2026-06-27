// ===========================================
// Not Found Page
// ===========================================

import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/button';
import { EmptyState } from '../components/EmptyState';

function NotFoundPage() {
  return (
    <div className="min-h-screen bg-app-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <EmptyState
          title="404 - Page Not Found"
          description="The page you're looking for doesn't exist or has been moved."
          icon={<Home className="w-16 h-16 text-muted-text" />}
          action={
            <div className="flex gap-4 justify-center">
              <Button asChild variant="outline">
                <Link to="/">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Go Back
                </Link>
              </Button>
              <Button asChild>
                <Link to="/dashboard">
                  <Home className="w-4 h-4 mr-2" />
                  Go to Dashboard
                </Link>
              </Button>
            </div>
          }
        />
      </div>
    </div>
  );
}

export default NotFoundPage;
