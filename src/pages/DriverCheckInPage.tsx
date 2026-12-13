import { useState, type FormEvent } from 'react';
import type { DriverProfile } from '../types';

interface DriverCheckInPageProps {
  drivers: DriverProfile[];
  onRegisterDriver: (driver: Omit<DriverProfile, 'id' | 'settlementDueEtb'>) => void;
  onSettleDriver: (driverId: string) => void;
}

export function DriverCheckInPage({ drivers, onRegisterDriver, onSettleDriver }: DriverCheckInPageProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [nationalId, setNationalId] = useState('');
  const [licenseNo, setLicenseNo] = useState('');
  const [plateNo, setPlateNo] = useState('');
  const [seatCapacity, setSeatCapacity] = useState(44);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onRegisterDriver({
      name,
      phone,
      nationalId,
      licenseNo,
      licenseExpiry: '2028-12-31',
      plateNo,
      seatCapacity,
    });
    setName('');
    setPhone('');
    setNationalId('');
    setLicenseNo('');
    setPlateNo('');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Driver NID Registry &amp; Cash Checkout</h1>
          <p className="page-subtitle">Register independent drivers with National ID and settle collected fares</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: 20, alignItems: 'start' }}>
        <form className="card" onSubmit={handleSubmit}>
          <h2 style={{ fontSize: '1rem', marginBottom: 12 }}>Register Driver &amp; Vehicle</h2>
          <div className="form-group">
            <label htmlFor="d-name">Driver Full Name</label>
            <input id="d-name" required value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="form-group">
            <label htmlFor="d-phone">Phone</label>
            <input id="d-phone" required placeholder="+2519..." value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div className="form-group">
            <label htmlFor="d-nid">National ID (FAN / NID)</label>
            <input id="d-nid" required placeholder="FIN-XXXX-XXXX" value={nationalId} onChange={(e) => setNationalId(e.target.value)} />
          </div>
          <div className="form-group">
            <label htmlFor="d-lic">Driving License No</label>
            <input id="d-lic" required value={licenseNo} onChange={(e) => setLicenseNo(e.target.value)} />
          </div>
          <div className="form-group">
            <label htmlFor="d-plate">Vehicle Plate No</label>
            <input id="d-plate" required placeholder="AA-3-XXXXX" value={plateNo} onChange={(e) => setPlateNo(e.target.value)} />
          </div>
          <div className="form-group">
            <label htmlFor="d-cap">Seat Capacity (4–65)</label>
            <input
              id="d-cap"
              type="number"
              min={4}
              max={65}
              required
              value={seatCapacity}
              onChange={(e) => setSeatCapacity(Number(e.target.value))}
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
            Register Driver &amp; Vehicle
          </button>
        </form>

        <div tabIndex={0} role="region" aria-labelledby="drv-cap" className="table-wrapper">
          <table>
            <caption id="drv-cap" style={{ textAlign: 'left', padding: '12px 14px', fontWeight: 700 }}>
              Verified Drivers &amp; Settlements
            </caption>
            <thead>
              <tr>
                <th>Driver</th>
                <th>National ID</th>
                <th>Vehicle</th>
                <th>Due</th>
                <th>Checkout</th>
              </tr>
            </thead>
            <tbody>
              {drivers.map((d) => (
                <tr key={d.id}>
                  <td>
                    <strong>{d.name}</strong>
                    <div style={{ fontSize: '0.78rem', color: '#475569' }}>{d.phone}</div>
                  </td>
                  <td className="mono">{d.nationalId}</td>
                  <td className="mono">{d.plateNo} ({d.seatCapacity}s)</td>
                  <td className="tabular">{d.settlementDueEtb.toLocaleString()} ETB</td>
                  <td>
                    {d.settlementDueEtb > 0 ? (
                      <button type="button" className="btn btn-outline" onClick={() => onSettleDriver(d.id)}>
                        Checkout Money
                      </button>
                    ) : (
                      <span className="badge badge-approved">Settled</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
