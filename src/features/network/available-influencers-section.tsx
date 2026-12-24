import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { hasApiConfig } from '@/app/config/environment';
import { LoadingState } from '@/components/common/loading-state';
import { getAvailableInfluencers, type AvailableInfluencer } from '@/features/network/public-network-api';
import './available-influencers-section.css';

const EMPTY_ROWS: AvailableInfluencer[] = [];

export function AvailableInfluencersSection({ previewLimit }: { previewLimit?: number } = {}) {
  const [search, setSearch] = useState('');
  const query = useQuery({
    queryKey: ['available-influencers'],
    queryFn: getAvailableInfluencers,
    enabled: hasApiConfig,
    staleTime: 60_000,
  });
  const rows = query.data ?? EMPTY_ROWS;
  const filteredRows = useMemo(() => {
    const value = search.trim().toLowerCase();
    return value ? rows.filter((influencer) => influencer.displayName.toLowerCase().includes(value)) : rows;
  }, [rows, search]);
  const visibleRows = filteredRows.slice(0, previewLimit ?? filteredRows.length);

  return (
    <section className="db-section available-influencers-section" id="available-influencers" aria-labelledby="available-influencers-title">
      <div className="wrap">
        <div className="section-head available-influencers-heading">
          <p className="eyebrow">INFLUENCER BOOKING</p>
          <h2 id="available-influencers-title">Influencer Aktif &amp; Siap Di-booking</h2>
          <p>Jelajahi influencer yang tersedia untuk kebutuhan campaign Buzzerhood.</p>
        </div>

        <div className="db-toolbar">
          <label className="db-search">
            <span className="label">Cari influencer</span>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari nama influencer..." />
          </label>
        </div>

        {!hasApiConfig ? <p className="db-empty">API belum dikonfigurasi pada environment ini.</p> : null}
        {query.isLoading ? <LoadingState /> : null}
        {query.isError ? <p className="db-empty">Daftar influencer tersedia belum dapat dimuat. Periksa API dan migration database.</p> : null}
        {query.isSuccess ? (
          <>
            <p className="db-meta"><strong>{filteredRows.length}</strong> influencer tersedia</p>
            <div className="db-table-wrap">
              <table className="db-table available-influencers-table">
                <thead><tr><th>Nama</th><th>Instagram</th><th>TikTok</th><th>Status</th></tr></thead>
                <tbody>
                  {visibleRows.map((influencer) => (
                    <tr key={influencer.id}>
                      <td><strong>{influencer.displayName}</strong></td>
                      <td>{influencer.instagramUrl ? <a className="available-influencer-profile" href={influencer.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label={`Buka Instagram ${influencer.displayName}`}>Lihat profil</a> : '—'}</td>
                      <td>{influencer.tiktokUrl ? <a className="available-influencer-profile" href={influencer.tiktokUrl} target="_blank" rel="noopener noreferrer" aria-label={`Buka TikTok ${influencer.displayName}`}>Lihat profil</a> : '—'}</td>
                      <td><span className="available-influencer-status">Siap booking</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredRows.length === 0 ? <p className="db-empty">Tidak ada influencer yang cocok.</p> : null}
            </div>
            {previewLimit && filteredRows.length > previewLimit ? <Link className="db-see-more" to="/database">Lihat Semua Influencer →</Link> : null}
          </>
        ) : null}
      </div>
    </section>
  );
}
