'use client';

import React, { useMemo, useState } from 'react';
import { CHEATSHEET_SECTIONS } from '@/data/cheatsheet';
import { normalizeVi } from '@/lib/matching';
import { Icon } from '@/components/Icons';

export function LibraryView() {
  const [filter, setFilter] = useState('Tất cả');
  const [query, setQuery] = useState('');

  const filterNames = useMemo(
    () => ['Tất cả', ...CHEATSHEET_SECTIONS.map(s => s.filter)],
    []
  );

  const visibleSections = useMemo(() => {
    const q = normalizeVi(query);
    const list =
      filter === 'Tất cả'
        ? CHEATSHEET_SECTIONS
        : CHEATSHEET_SECTIONS.filter(s => s.filter === filter);

    return list
      .map(sec => ({
        ...sec,
        items: q
          ? sec.items.filter(
              it =>
                normalizeVi(it.k).includes(q) ||
                normalizeVi(it.v).includes(q) ||
                normalizeVi(sec.title).includes(q)
            )
          : sec.items
      }))
      .filter(sec => sec.items.length > 0);
  }, [filter, query]);

  return (
    <section className="tab-panel active">
      <div className="panel-header">
        <div>
          <div className="mono-label accent">MODULE 07 // ĐỐI CHIẾU CHUẨN ETS &amp; 600 ESSENTIAL WORDS</div>
          <h2>BÍ KÍP &amp; TÀI LIỆU TRA NHANH 450+</h2>
        </div>
        <div className="search-wrap">
          <Icon name="search" className="search-ico" />
          <input
            type="text"
            className="fc-input lib-search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Tìm nhanh công thức (VD: despite, prior, being, đuôi, paraphrase)..."
          />
        </div>
      </div>

      <div className="filter-bar">
        {filterNames.map(f => (
          <button
            key={f}
            type="button"
            className={`filter-pill ${filter === f ? 'active' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="library-grid">
        {visibleSections.length === 0 ? (
          <p className="muted-text">Không tìm thấy công thức nào khớp từ khóa này.</p>
        ) : (
          visibleSections.map(sec => (
            <div key={sec.id} className="cs-card">
              <span className="topic-tag">{sec.tag}</span>
              <h3>{sec.title}</h3>
              <div className="cs-list">
                {sec.items.map(it => (
                  <div key={it.k} className="cs-item">
                    <div className="cs-k">{it.k}</div>
                    <div className="cs-v">{it.v}</div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
