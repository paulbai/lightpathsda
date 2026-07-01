# Corpus — Licensing Notes

The LightPath SDA corpus is a **closed, authoritative** set of sources. Nothing
is ingested until its licensing is confirmed in writing (PRD §7.4 — Critical
Pre-Development Action).

| Source | Access | Licensing status |
|---|---|---|
| Ellen G. White writings | EGW Estate Developer API (`EGW_API_KEY`) | ⚠️ Confirm terms for a **commercial AI** product before ingest |
| Bible — **KJV** | Public-domain JSON (`corpus/bible/`) | ✅ **Public domain — ready to ingest** |
| Bible — NKJV | API.Bible (`BIBLE_API_KEY`) | ⚠️ Confirm translation license terms |
| SDA Church Manual | `corpus/church_manual/` | ⚠️ Obtain written reproduction confirmation |
| 28 Fundamental Beliefs | `corpus/fundamentals/` | Official public documentation |

### KJV — ready now (public domain)

```bash
cd backend && source venv/bin/activate
python scripts/ingest/fetch_kjv.py                 # downloads 66 books to corpus/bible/ (no key)
python scripts/ingest/ingest_bible.py --dry-run    # verify parsing/chunking (no key)
python scripts/ingest/ingest_bible.py              # embed + upsert (needs OPENAI + PINECONE keys)
```

This populates the Pinecone `bible-kjv` namespace (~31k verse-chunks). Once
ingested, run the backend with `LOCAL_MODE` unset to get full dense-retrieval
Bible answers. KJV book files in `corpus/bible/` are public domain and safe to
commit (they are not covered by the `.gitignore` restrictions above).

Ingest scripts live in `backend/scripts/ingest/`. They run **once** at Phase 0
and write embeddings to Pinecone namespaces: `bible-kjv`, `bible-nkjv`, `egw`,
`church-manual`, `fundamentals` (Technical Architecture §10.5).

Source documents are **not** committed to git except where licensing explicitly
permits (see `.gitignore`).
