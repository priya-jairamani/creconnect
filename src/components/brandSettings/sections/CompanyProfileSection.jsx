import PropTypes from 'prop-types';
import Input from '@/components/common/Input';
import Avatar from '@/components/common/Avatar';
import Button from '@/components/common/Button';

const COMPANY_SIZES = ['Startup (1-10)', 'Growing (11-50)', 'Mid-size (51-200)', 'Enterprise (200+)'];
const BRAND_COLORS = ['#6d5cff', '#16b364', '#f5a623', '#f0445f', '#3aa0ff', '#a855f7', '#ec4899', '#14b8a6'];

function Field({ label, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-fg">{label}</label>
      {children}
    </div>
  );
}
Field.propTypes = { label: PropTypes.string.isRequired, children: PropTypes.node.isRequired };

export default function CompanyProfileSection({ values, onChange }) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-semibold text-fg-muted uppercase tracking-wide mb-3">Basic Information</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <Input label="Company Name" name="companyName" value={values.companyName} onChange={(e) => onChange('companyName', e.target.value)} placeholder="Acme Co." />
          <Input label="Brand Name" name="brandName" value={values.brandName} onChange={(e) => onChange('brandName', e.target.value)} placeholder="Acme" />
          <Input label="Company Tagline" name="tagline" value={values.tagline} onChange={(e) => onChange('tagline', e.target.value)} placeholder="Your brand's one-liner" className="sm:col-span-2" />
          <Field label="Industry">
            <Input name="industry" value={values.industry} onChange={(e) => onChange('industry', e.target.value)} placeholder="e.g. Fashion, Tech" />
          </Field>
          <Field label="Founded Year">
            <Input name="foundedYear" type="number" value={values.foundedYear} onChange={(e) => onChange('foundedYear', e.target.value)} placeholder="2018" />
          </Field>
          <Field label="Company Size">
            <select className="input-base w-full" value={values.companySize} onChange={(e) => onChange('companySize', e.target.value)}>
              <option value="">Select size</option>
              {COMPANY_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </Field>
          <Input label="Headquarters" name="headquarters" value={values.headquarters} onChange={(e) => onChange('headquarters', e.target.value)} placeholder="Lahore, Pakistan" />
          <Input label="Website" name="website" type="url" value={values.website} onChange={(e) => onChange('website', e.target.value)} placeholder="https://yoursite.com" className="sm:col-span-2" />
          <Field label="Company Description" >
            <textarea
              className="input-base w-full min-h-[100px] resize-y"
              value={values.description}
              onChange={(e) => onChange('description', e.target.value)}
              placeholder="Tell creators about your brand, mission, and what makes you unique."
            />
          </Field>
        </div>
      </div>

      <div className="pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
        <h3 className="text-sm font-semibold text-fg-muted uppercase tracking-wide mb-3 mt-5">Brand Identity</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="card rounded-2xl p-4 flex items-center gap-4" style={{ background: 'var(--surface-2)' }}>
            <Avatar src={values.logoUrl} initials={values.companyName?.slice(0, 2)?.toUpperCase()} size="xl" />
            <div className="min-w-0">
              <p className="text-fg font-medium text-sm mb-1">Logo</p>
              <p className="text-fg-muted text-xs mb-2">PNG or JPG, square, max 2MB</p>
              <Button variant="secondary" size="xs">Upload Logo</Button>
            </div>
          </div>
          <div className="card rounded-2xl p-4 flex items-center gap-4" style={{ background: 'var(--surface-2)' }}>
            <div className="w-20 h-12 rounded-xl flex-shrink-0" style={{ background: 'linear-gradient(135deg, #857fff 0%, #4c2dd1 100%)' }} />
            <div className="min-w-0">
              <p className="text-fg font-medium text-sm mb-1">Cover Banner</p>
              <p className="text-fg-muted text-xs mb-2">Recommended 1600×400px</p>
              <Button variant="secondary" size="xs">Upload Banner</Button>
            </div>
          </div>
        </div>

        <div className="mt-4">
          <Field label="Brand Color">
            <div className="flex flex-wrap gap-2">
              {BRAND_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => onChange('brandColor', c)}
                  className="w-8 h-8 rounded-full flex-shrink-0 transition-transform"
                  style={{
                    background: c,
                    outline: values.brandColor === c ? `2px solid ${c}` : 'none',
                    outlineOffset: '2px',
                    transform: values.brandColor === c ? 'scale(1.1)' : 'scale(1)',
                    border: '2px solid var(--surface)',
                  }}
                  aria-label={`Use color ${c}`}
                />
              ))}
            </div>
          </Field>
        </div>

        <div className="mt-4">
          <p className="text-sm font-medium text-fg mb-2">Brand Assets</p>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="xs">📁 Manage Brand Assets</Button>
            <span className="text-fg-muted text-xs">Style guides, fonts, product photography</span>
          </div>
        </div>
      </div>
    </div>
  );
}

CompanyProfileSection.propTypes = {
  values: PropTypes.object.isRequired,
  onChange: PropTypes.func.isRequired,
};
