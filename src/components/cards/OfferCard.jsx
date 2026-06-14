import PropTypes from 'prop-types';
import Badge from '@/components/common/Badge';
import Button from '@/components/common/Button';

export default function OfferCard({ offer, onAccept, onDecline }) {
  const isNew = offer.status === 'new';

  return (
    <div className="card card-hover rounded-2xl p-5 flex flex-col sm:flex-row gap-4">
      {/* Left: badge */}
      <div className="flex-shrink-0 pt-0.5">
        <Badge
          variant={isNew ? 'brand' : 'neutral'}
          label={isNew ? 'New offer' : 'Pending'}
          dot
        />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-fg mb-1" style={{ fontFamily: 'Sora, sans-serif' }}>
          {offer.brand}
        </h3>
        <p className="text-fg-muted text-sm mb-3 leading-relaxed">{offer.description}</p>
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="text-brand-400 font-semibold text-sm">
            {offer.currency === 'PKR'
              ? `PKR ${offer.amount.toLocaleString()}`
              : `$${offer.amount.toLocaleString()}`}
          </span>
          <span
            className="text-xs px-2.5 py-0.5 rounded-full text-fg-muted"
            style={{ background: 'var(--surface-2)' }}
          >
            {offer.offerType}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex sm:flex-col gap-2 items-end justify-end flex-shrink-0">
        {isNew ? (
          <>
            <Button variant="primary" size="sm" onClick={() => onAccept?.(offer)}>
              Accept
            </Button>
            <Button variant="danger" size="sm" onClick={() => onDecline?.(offer)}>
              Decline
            </Button>
          </>
        ) : (
          <p className="text-fg-muted text-xs italic">{offer.pendingMessage}</p>
        )}
      </div>
    </div>
  );
}

OfferCard.propTypes = {
  offer: PropTypes.shape({
    id:             PropTypes.string.isRequired,
    brand:          PropTypes.string.isRequired,
    description:    PropTypes.string,
    amount:         PropTypes.number,
    currency:       PropTypes.string,
    offerType:      PropTypes.string,
    status:         PropTypes.string.isRequired,
    pendingMessage: PropTypes.string,
  }).isRequired,
  onAccept:  PropTypes.func,
  onDecline: PropTypes.func,
};
