import React from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/ui/EmptyState';
import { Button } from '../components/ui/Button';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="py-16 text-center max-w-md mx-auto space-y-4">
      <EmptyState
        type="shelf"
        title="Shelf Section Not Located (404)"
        description="The accession index or page you are seeking does not exist on this shelf aisle."
      />
      <div className="pt-2">
        <Link to="/">
          <Button variant="primary" size="md">
            Return to Reading Room Desk →
          </Button>
        </Link>
      </div>
    </div>
  );
};
