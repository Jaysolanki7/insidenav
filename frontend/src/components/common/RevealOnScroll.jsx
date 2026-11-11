import React from 'react';
import useInView from '../../hooks/useInView';

/**
 * RevealOnScroll
 * Section-level scroll reveal: fade + short lift, optional direction.
 * Transform and opacity only, so sections never trigger layout.
 */
export default function RevealOnScroll({
  children,
  className = '',
  delay = 0,
  threshold = 0.12,
  direction = 'up', // 'up' | 'down' | 'left' | 'right' | 'fade'
  ...props
}) {
  const [elementRef, isVisible] = useInView({ threshold });

  const getTransformStyle = () => {
    if (isVisible) return 'none';
    switch (direction) {
      case 'up':
        return 'translate3d(0, 20px, 0)';
      case 'down':
        return 'translate3d(0, -20px, 0)';
      case 'left':
        return 'translate3d(20px, 0, 0)';
      case 'right':
        return 'translate3d(-20px, 0, 0)';
      case 'fade':
      default:
        return 'none';
    }
  };

  return (
    <div
      ref={elementRef}
      className={`transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isVisible ? 'opacity-100 is-revealed' : 'opacity-0'
      } ${className}`}
      style={{
        transform: getTransformStyle(),
        transitionDelay: `${delay}ms`,
      }}
      {...props}
    >
      {children}
    </div>
  );
}

/**
 * RevealGroup
 * Container that staggers its direct children into view once, using the
 * `.reveal-group` / `.is-revealed` rules from index.css (60ms cadence).
 */
export function RevealGroup({
  children,
  className = '',
  as: Tag = 'div',
  threshold = 0.15,
  ...props
}) {
  const [groupRef, isRevealed] = useInView({ threshold, rootMargin: '0px 0px -60px 0px' });

  return (
    <Tag
      ref={groupRef}
      className={`reveal-group ${isRevealed ? 'is-revealed' : ''} ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}
