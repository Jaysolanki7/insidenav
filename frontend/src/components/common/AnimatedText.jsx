import React from 'react';
import useInView from '../../hooks/useInView';

/**
 * Flattens heading children into reveal units.
 * Strings are split into individual words (each stays its own inline-block so
 * normal line wrapping is preserved); elements such as an accent <span> are
 * treated as a single animated unit.
 */
function tokenizeChildren(children) {
  const tokens = [];
  let unitIndex = 0;

  const pushUnit = (token) => {
    tokens.push({ ...token, unitIndex });
    unitIndex += 1;
  };

  React.Children.forEach(children, (child, childIndex) => {
    if (child === null || child === undefined || typeof child === 'boolean') return;

    if (typeof child === 'string' || typeof child === 'number') {
      const parts = String(child).split(/(\s+)/);
      parts.forEach((part, partIndex) => {
        if (!part) return;
        const key = `${childIndex}-${partIndex}`;
        if (/^\s+$/.test(part)) {
          tokens.push({ kind: 'space', text: part, key: `space-${key}` });
        } else {
          pushUnit({ kind: 'word', text: part, key: `word-${key}` });
        }
      });
      return;
    }

    if (React.isValidElement(child)) {
      pushUnit({ kind: 'node', node: child, key: child.key ?? `node-${childIndex}` });
    }
  });

  return tokens;
}

/**
 * AnimatedText
 * Word-by-word mask reveal for headings. Every word slides up from behind an
 * overflow-hidden mask on a 50ms cadence, triggered once when scrolled into view.
 * The text stays in normal document order, so screen readers and text selection
 * behave exactly as they do with plain markup.
 */
export default function AnimatedText({
  children,
  as: Tag = 'h2',
  className = '',
  delay = 0,
  step = 50,
  threshold = 0.2,
  ...props
}) {
  const [elementRef, isRevealed] = useInView({ threshold, rootMargin: '0px 0px -30px 0px' });
  const tokens = tokenizeChildren(children);

  return (
    <Tag
      ref={elementRef}
      className={`${isRevealed ? 'is-revealed' : ''} ${className}`}
      {...props}
    >
      {tokens.map((token) => {
        if (token.kind === 'space') {
          return <React.Fragment key={token.key}>{token.text}</React.Fragment>;
        }

        return (
          <span className="text-mask" key={token.key}>
            <span
              className="text-mask-word"
              style={{ '--word-delay': `${delay + token.unitIndex * step}ms` }}
            >
              {token.kind === 'word' ? token.text : token.node}
            </span>
          </span>
        );
      })}
    </Tag>
  );
}
