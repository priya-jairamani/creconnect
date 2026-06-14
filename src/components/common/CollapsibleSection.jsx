import { useState } from 'react';
import PropTypes from 'prop-types';

export default function CollapsibleSection({ icon, title, subtitle, badge, defaultOpen = true, children }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <section className="card rounded-2xl overflow-hidden">
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-4 p-5 text-left"
      >
        <div className="flex items-center gap-3 min-w-0">
          {icon && (
            <span
              className="w-9 h-9 rounded-xl flex items-center justify-center text-base flex-shrink-0"
              style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}
            >
              {icon}
            </span>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="font-semibold text-fg truncate" style={{ fontFamily: 'Sora, sans-serif' }}>
                {title}
              </h2>
              {badge}
            </div>
            {subtitle && <p className="text-fg-muted text-xs mt-0.5 truncate">{subtitle}</p>}
          </div>
        </div>
        <span
          className="text-fg-muted text-sm flex-shrink-0 transition-transform"
          style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
        >
          ▾
        </span>
      </button>
      {isOpen && (
        <div className="px-5 pb-5 border-t" style={{ borderColor: 'var(--border)' }}>
          <div className="pt-5">{children}</div>
        </div>
      )}
    </section>
  );
}

CollapsibleSection.propTypes = {
  icon: PropTypes.node,
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  badge: PropTypes.node,
  defaultOpen: PropTypes.bool,
  children: PropTypes.node.isRequired,
};
