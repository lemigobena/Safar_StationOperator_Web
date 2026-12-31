import { useMemo, useState, type FormEvent } from 'react';
import { SearchIcon, ShieldCheckIcon } from '../components/Icons';
import {
  ETHIOPIAN_VEHICLE_CATEGORIES,
  getVehicleCategoryMeta,
} from '../data/vehicleCategories';
import { TRANSLATIONS } from '../i18n/translations';
import type { DriverProfile, DriverStatus, Language, VehicleCategory } from '../types';

interface DriverCheckInPageProps {
  drivers: DriverProfile[];
  lang: Language;
  onRegisterDriver: (driver: Omit<DriverProfile, 'id' | 'settlementDueEtb'>) => void;
  onUpdateDriverStatus: (driverId: string, status: DriverStatus) => void;
}

type StatusFilter = 'ALL' | DriverStatus;

export function DriverCheckInPage({
  drivers,
  lang,
  onRegisterDriver,
  onUpdateDriverStatus,
}: DriverCheckInPageProps) {
  const t = TRANSLATIONS[lang];
  const [nationalId, setNationalId] = useState('');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [licenseNo, setLicenseNo] = useState('');
  const [licenseExpiry, setLicenseExpiry] = useState('');
  const [plateNo, setPlateNo] = useState('');
  const [vehicleCategory, setVehicleCategory] = useState<VehicleCategory>('Level 1 Bus');
  const [seatCapacity, setSeatCapacity] = useState(45);
  const [routePermitExpiry, setRoutePermitExpiry] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [selectedDriver, setSelectedDriver] = useState<DriverProfile | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const selectedCategoryMeta = getVehicleCategoryMeta(vehicleCategory);

  const filteredDrivers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return drivers.filter((d) => {
      if (statusFilter !== 'ALL' && d.status !== statusFilter) return false;
      if (q) {
        return `${d.name} ${d.nationalId} ${d.plateNo} ${d.licenseNo} ${d.vehicleCategory ?? ''}`
          .toLowerCase()
          .includes(q);
      }
      return true;
    });
  }, [drivers, search, statusFilter]);

  const handleCategoryChange = (nextCategory: VehicleCategory) => {
    setVehicleCategory(nextCategory);
    const meta = getVehicleCategoryMeta(nextCategory);
    if (meta) {
      setSeatCapacity(meta.defaultSeats);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onRegisterDriver({
      name: name.trim(),
      phone: phone.trim(),
      nationalId: nationalId.trim(),
      licenseNo: licenseNo.trim(),
      licenseExpiry,
      routePermitExpiry,
      plateNo: plateNo.trim(),
      vehicleCategory,
      seatCapacity,
      status: 'Active',
    });
    setNotice(
      `Registered ${name.trim()} (${nationalId.trim()}) with ${vehicleCategory} (${seatCapacity} seats).`
    );
    setNationalId('');
    setPhone('');
    setName('');
    setLicenseNo('');
    setLicenseExpiry('');
    setPlateNo('');
    setVehicleCategory('Level 1 Bus');
    setSeatCapacity(45);
    setRoutePermitExpiry('');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t.drivers.title}</h1>
          <p className="page-subtitle">{t.drivers.subtitle}</p>
        </div>
        <div className="shift-pill mono">REGISTRY &bull; {drivers.length} DRIVERS</div>
      </div>

      {notice && (
        <div className="settled-banner" role="status">
          <span>{notice}</span>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setNotice(null)}
            style={{ background: '#fff' }}
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="split-grid-drivers">
        <form className="card" onSubmit={handleSubmit}>
          <h2 style={{ fontSize: '0.98rem', fontWeight: 800, marginBottom: 4 }}>{t.drivers.formTitle}</h2>
          <p className="page-subtitle" style={{ marginBottom: 16 }}>
            {t.drivers.formSubtitle}
          </p>

          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="d-nid">National ID / FAN</label>
              <input
                id="d-nid"
                required
                placeholder="FAN-XXXXXXX"
                value={nationalId}
                onChange={(e) => setNationalId(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="d-phone">Phone</label>
              <input
                id="d-phone"
                required
                placeholder="+2519..."
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="d-name">Full Name</label>
            <input
              id="d-name"
              required
              placeholder="Enter driver full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="d-lic">Driving License No.</label>
              <input
                id="d-lic"
                required
                placeholder="ET-DL-XXXXXX"
                value={licenseNo}
                onChange={(e) => setLicenseNo(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="d-lic-exp">License Expiry Date</label>
              <input
                id="d-lic-exp"
                type="date"
                required
                value={licenseExpiry}
                onChange={(e) => setLicenseExpiry(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="d-category">Vehicle Category (Ethiopian Intercity)</label>
            <select
              id="d-category"
              value={vehicleCategory}
              onChange={(e) => handleCategoryChange(e.target.value as VehicleCategory)}
            >
              {ETHIOPIAN_VEHICLE_CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
            {selectedCategoryMeta && (
              <span style={{ fontSize: '0.73rem', color: '#64748b' }}>
                {selectedCategoryMeta.typicalModels} &bull; {selectedCategoryMeta.minSeats}–
                {selectedCategoryMeta.maxSeats} seats &bull; {selectedCategoryMeta.scope}
              </span>
            )}
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="d-plate">Vehicle Plate</label>
              <input
                id="d-plate"
                required
                placeholder="AA-3-XXXXX"
                value={plateNo}
                onChange={(e) => setPlateNo(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="d-cap">
                Seat Capacity ({selectedCategoryMeta?.minSeats ?? 4}–
                {selectedCategoryMeta?.maxSeats ?? 65})
              </label>
              <input
                id="d-cap"
                type="number"
                min={selectedCategoryMeta?.minSeats ?? 4}
                max={selectedCategoryMeta?.maxSeats ?? 65}
                required
                value={seatCapacity}
                onChange={(e) => setSeatCapacity(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="d-permit">Route Permit Expiry Date</label>
            <input
              id="d-permit"
              type="date"
              required
              value={routePermitExpiry}
              onChange={(e) => setRoutePermitExpiry(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '10px 14px', marginTop: 4 }}>
            <ShieldCheckIcon size={16} /> {t.drivers.verifyRegister}
          </button>
          <p style={{ textAlign: 'center', fontSize: '0.75rem', color: '#64748b', marginTop: 10 }}>
            {t.drivers.cannotSelfRegister}
          </p>
        </form>

        <section className="table-card">
          <div className="table-card-header">
            <h2 className="table-card-title">{t.drivers.tableTitle}</h2>
            <span className="table-card-count tabular">
              Showing {filteredDrivers.length} of {drivers.length}
            </span>
          </div>

          <div style={{ padding: '14px 18px', borderBottom: '1px solid #eef2f6', display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between' }}>
            <div className="search-input-wrap" style={{ flex: 1, minWidth: 200 }}>
              <SearchIcon size={15} />
              <input
                type="search"
                placeholder={t.drivers.searchPlaceholder}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="pill-tabs" role="tablist" aria-label="Filter drivers by status">
              {(['ALL', 'Active', 'License Expired', 'Suspended'] as StatusFilter[]).map((status) => (
                <button
                  key={status}
                  type="button"
                  role="tab"
                  aria-selected={statusFilter === status}
                  className={`pill-tab${statusFilter === status ? ' active' : ''}`}
                  onClick={() => setStatusFilter(status)}
                >
                  {status === 'ALL' ? 'All' : status}
                </button>
              ))}
            </div>
          </div>

          <div tabIndex={0} role="region" aria-label={t.drivers.tableTitle} className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Driver &amp; NID</th>
                  <th>License &amp; Expiry</th>
                  <th>Vehicle &amp; Type</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredDrivers.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: '#64748b', padding: '28px 18px' }}>
                      No drivers match the current search or filter.
                    </td>
                  </tr>
                ) : (
                  filteredDrivers.map((d) => {
                    const badgeCls =
                      d.status === 'Active'
                        ? 'badge-active'
                        : d.status === 'Suspended'
                          ? 'badge-suspended'
                          : 'badge-expired';
                    return (
                      <tr key={d.id}>
                        <td>
                          <div className="cell-primary">{d.name}</div>
                          <div className="cell-sub mono">{d.nationalId}</div>
                        </td>
                        <td>
                          <div className="mono" style={{ fontSize: '0.78rem', fontWeight: 600 }}>
                            {d.licenseNo}
                          </div>
                          <div
                            className="cell-sub mono"
                            style={{ color: d.status === 'License Expired' ? '#b91c1c' : undefined }}
                          >
                            Exp: {d.licenseExpiry}
                          </div>
                        </td>
                        <td>
                          <div className="mono" style={{ fontWeight: 600 }}>
                            {d.plateNo}
                          </div>
                          <div className="cell-sub">
                            {d.vehicleCategory ? `${d.vehicleCategory} • ` : ''}
                            {d.seatCapacity} seats
                          </div>
                        </td>
                        <td>
                          <span className={`badge ${badgeCls}`}>{d.status}</span>
                        </td>
                        <td>
                          {d.status === 'License Expired' ? (
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => {
                                onUpdateDriverStatus(d.id, 'Active');
                                setNotice(`Updated permit for ${d.name} — status set to Active.`);
                              }}
                            >
                              Update Permit
                            </button>
                          ) : (
                            <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelectedDriver(d)}>
                              View
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {selectedDriver && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="driver-detail-title">
          <div className="modal-card modal-md">
            <div className="modal-header">
              <h2 id="driver-detail-title" className="modal-title">{selectedDriver.name}</h2>
              <button type="button" className="modal-close" onClick={() => setSelectedDriver(null)} aria-label="Close">
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="meta-box">
                <div>
                  <div className="meta-label">National ID (FAN)</div>
                  <div className="meta-value mono">{selectedDriver.nationalId}</div>
                </div>
                <div>
                  <div className="meta-label">Phone</div>
                  <div className="meta-value mono">{selectedDriver.phone}</div>
                </div>
                <div>
                  <div className="meta-label">License No.</div>
                  <div className="meta-value mono">{selectedDriver.licenseNo}</div>
                </div>
                <div>
                  <div className="meta-label">Route Permit Expiry</div>
                  <div className="meta-value mono">{selectedDriver.routePermitExpiry}</div>
                </div>
                <div>
                  <div className="meta-label">Vehicle Plate</div>
                  <div className="meta-value mono">{selectedDriver.plateNo}</div>
                </div>
                <div>
                  <div className="meta-label">Category &amp; Capacity</div>
                  <div className="meta-value">
                    {selectedDriver.vehicleCategory ? `${selectedDriver.vehicleCategory} • ` : ''}
                    {selectedDriver.seatCapacity} seats
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <span className="badge badge-active">{selectedDriver.status}</span>
              <button type="button" className="btn btn-primary" onClick={() => setSelectedDriver(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
