import { useEffect, useState } from 'react';

export default function ResponsiveImage({
  className = '',
  src,
  mobileSrc,
  alt = '',
  loading = 'lazy',
  onLoad,
  onError,
  ...rest
}) {
  const [loaded, setLoaded] = useState(false);
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = (e) => setIsMobile(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const resolvedSrc = isMobile && mobileSrc ? mobileSrc : src;

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      loading={loading}
      className={`${className} ${loaded ? '' : 'skeleton-image is-loading'}`.trim()}
      onLoad={(e) => {
        setLoaded(true);
        onLoad?.(e);
      }}
      onError={(e) => {
        setLoaded(true);
        onError?.(e);
      }}
      {...rest}
    />
  );
}
