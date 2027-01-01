import React, { useState } from 'react';
import { ArticleData, ArticleStep } from '../types/article';

interface AdminProps {
  initialArticles: ArticleData[];
  onExit: () => void;
}

const emptyStep = (num: number): ArticleStep => ({ num, title: '', desc: '' });

const emptyDraft = (): ArticleData => ({
  id: '',
  title: '',
  category: '',
  readTime: '5 menit',
  summary: '',
  note: '',
  steps: [emptyStep(1)],
});

const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `artikel-${Date.now()}`;

export default function Admin({ initialArticles, onExit }: AdminProps) {
  const [articles, setArticles] = useState<ArticleData[]>(initialArticles);
  const [view, setView] = useState<'list' | 'create' | 'edit'>('list');
  const [draft, setDraft] = useState<ArticleData>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');

  const filtered = articles.filter((a) =>
    `${a.id} ${a.title} ${a.category}`.toLowerCase().includes(query.toLowerCase())
  );

  const openCreate = () => {
    setDraft(emptyDraft());
    setEditingId(null);
    setError('');
    setView('create');
  };

  const openEdit = (article: ArticleData) => {
    setDraft({ ...article, steps: article.steps.map((s) => ({ ...s })) });
    setEditingId(article.id);
    setError('');
    setView('edit');
  };

  const setField = <K extends keyof ArticleData>(key: K, value: ArticleData[K]) =>
    setDraft((prev) => ({ ...prev, [key]: value }));

  const setStep = (idx: number, key: keyof ArticleStep, value: string) =>
    setDraft((prev) => ({
      ...prev,
      steps: prev.steps.map((s, i) =>
        i === idx ? { ...s, [key]: key === 'num' ? Number(value) || i + 1 : value } : s
      ),
    }));

  const addStep = () =>
    setDraft((prev) => ({ ...prev, steps: [...prev.steps, emptyStep(prev.steps.length + 1)] }));

  const removeStep = (idx: number) =>
    setDraft((prev) => ({
      ...prev,
      steps: prev.steps.filter((_, i) => i !== idx).map((s, i) => ({ ...s, num: i + 1 })),
    }));

  const save = () => {
    if (!draft.title.trim() || !draft.category.trim()) {
      setError('Judul dan kategori wajib diisi.');
      return;
    }
    if (!draft.steps.length || draft.steps.some((s) => !s.title.trim())) {
      setError('Minimal 1 langkah dan judul tiap langkah wajib diisi.');
      return;
    }
    const id = editingId ?? slugify(draft.id || draft.title);
    if (!editingId && articles.some((a) => a.id === id)) {
      setError(`ID "${id}" sudah ada.`);
      return;
    }
    const clean: ArticleData = {
      ...draft,
      id,
      title: draft.title.trim(),
      category: draft.category.trim(),
      steps: draft.steps.map((s, i) => ({ ...s, num: i + 1 })),
    };
    setArticles((prev) =>
      editingId ? prev.map((a) => (a.id === editingId ? clean : a)) : [...prev, clean]
    );
    setView('list');
    setError('');
  };

  const removeArticle = (id: string) => {
    if (!window.confirm(`Hapus artikel "${id}"?`)) return;
    setArticles((prev) => prev.filter((a) => a.id !== id));
  };

  return (
    <main className="admin-page">
      <div className="admin-header">
        <div>
          <h1>Admin Artikel</h1>
          <p>Kelola artikel dokumentasi — mode desain (in-memory, database menyusul).</p>
        </div>
        <button className="admin-btn ghost" onClick={onExit}>← Kembali ke Dokumentasi</button>
      </div>

      {view === 'list' && (
        <>
          <div className="admin-toolbar">
            <input
              className="admin-input"
              placeholder="Cari judul / ID / kategori..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button className="admin-btn primary" onClick={openCreate}>+ Artikel Baru</button>
          </div>
          <div className="admin-count">{filtered.length} dari {articles.length} artikel</div>
          <table className="admin-table">
            <thead>
              <tr><th>ID</th><th>Judul</th><th>Kategori</th><th>Langkah</th><th>Aksi</th></tr>
            </thead>
            <tbody>
              {filtered.map((a) => (
                <tr key={a.id}>
                  <td><code>{a.id}</code></td>
                  <td>{a.title}</td>
                  <td>{a.category}</td>
                  <td>{a.steps.length}</td>
                  <td className="admin-actions">
                    <button className="admin-btn small" onClick={() => openEdit(a)}>Edit</button>
                    <button className="admin-btn small danger" onClick={() => removeArticle(a.id)}>Hapus</button>
                  </td>
                </tr>
              ))}
              {!filtered.length && <tr><td colSpan={5} className="admin-empty">Tidak ada artikel.</td></tr>}
            </tbody>
          </table>
        </>
      )}

      {(view === 'create' || view === 'edit') && (
        <div className="admin-form">
          <div className="admin-form-head">
            <h2>{view === 'create' ? 'Buat Artikel Baru' : `Edit: ${editingId}`}</h2>
            <button className="admin-btn ghost" onClick={() => setView('list')}>Batal</button>
          </div>
          {error && <div className="admin-error">{error}</div>}

          <div className="admin-grid">
            <label>ID (slug)<input className="admin-input" value={draft.id} disabled={!!editingId}
              placeholder="otomatis dari judul" onChange={(e) => setField('id', e.target.value)} /></label>
            <label>Kategori<input className="admin-input" value={draft.category}
              onChange={(e) => setField('category', e.target.value)} /></label>
            <label className="full">Judul<input className="admin-input" value={draft.title}
              onChange={(e) => setField('title', e.target.value)} /></label>
            <label>Read Time<input className="admin-input" value={draft.readTime}
              onChange={(e) => setField('readTime', e.target.value)} /></label>
            <label>Penulis<input className="admin-input" value={draft.author ?? ''}
              onChange={(e) => setField('author', e.target.value)} /></label>
            <label className="full">Ringkasan<textarea className="admin-input" rows={2} value={draft.summary}
              onChange={(e) => setField('summary', e.target.value)} /></label>
            <label className="full">Catatan<textarea className="admin-input" rows={2} value={draft.note ?? ''}
              onChange={(e) => setField('note', e.target.value)} /></label>
          </div>

          <h3>Langkah Tutorial</h3>
          {draft.steps.map((step, idx) => (
            <div className="admin-step" key={idx}>
              <div className="admin-step-head">
                <strong>Langkah {idx + 1}</strong>
                <button className="admin-btn small danger" onClick={() => removeStep(idx)}>Hapus</button>
              </div>
              <div className="admin-grid">
                <label className="full">Judul langkah<input className="admin-input" value={step.title}
                  onChange={(e) => setStep(idx, 'title', e.target.value)} /></label>
                <label className="full">Deskripsi<textarea className="admin-input" rows={2} value={step.desc}
                  onChange={(e) => setStep(idx, 'desc', e.target.value)} /></label>
                <label>Catatan screenshot<input className="admin-input" value={step.screenshotNote ?? ''}
                  onChange={(e) => setStep(idx, 'screenshotNote', e.target.value)} /></label>
                <label>Path gambar<input className="admin-input" value={step.image ?? ''}
                  onChange={(e) => setStep(idx, 'image', e.target.value)} /></label>
                <label className="full">Caption<input className="admin-input" value={step.caption ?? ''}
                  onChange={(e) => setStep(idx, 'caption', e.target.value)} /></label>
              </div>
            </div>
          ))}
          <div className="admin-form-foot">
            <button className="admin-btn" onClick={addStep}>+ Tambah Langkah</button>
            <button className="admin-btn primary" onClick={save}>Simpan</button>
          </div>
        </div>
      )}
    </main>
  );
}
