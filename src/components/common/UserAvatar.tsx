import React from 'react';

interface UserAvatarProps {
  src?: string;
  name?: string;
  className?: string;
  iconClassName?: string;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  src,
  name,
  className = 'w-10 h-10',
}) => {
  const [hasError, setHasError] = React.useState(false);

  // If no src or explicit error loading image, render clean placeholder matching reference image
  if (!src || src.trim() === '' || hasError) {
    return (
      <div
        className={`${className} rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0 overflow-hidden relative shadow-2xs`}
        title={name || 'User Avatar'}
      >
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="w-full h-full text-slate-300"
          aria-hidden="true"
        >
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z" />
        </svg>
      </div>
    );
  }

  return (
    <div className={`${className} rounded-full overflow-hidden shrink-0 border border-slate-200 bg-slate-100`}>
      <img
        src={src}
        alt={name || 'User Avatar'}
        className="w-full h-full object-cover"
        onError={() => setHasError(true)}
      />
    </div>
  );
};
