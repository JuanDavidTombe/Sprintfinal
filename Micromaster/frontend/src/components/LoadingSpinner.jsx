import React from 'react';

export default function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center p-8">
      <div className="w-8 h-8 border-2 border-mm-primary/20 border-t-mm-primary rounded-full animate-spin"></div>
    </div>
  );
}
