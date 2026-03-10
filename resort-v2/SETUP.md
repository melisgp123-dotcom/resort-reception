# 🏖️ Resort Reception AI — Setup in 20 minuti
## Vercel (hosting) + Supabase (database)

---

## COSA HAI IN QUESTA CARTELLA

```
resort/
├── public/
│   ├── index.html      ← App ospiti (via QR code, pubblica)
│   └── admin.html      ← Pannello staff (URL segreto)
├── api/
│   ├── chat.js         ← Proxy Claude API (nasconde la tua chiave)
│   ├── conversations.js← CRUD conversazioni
│   ├── kb.js           ← Knowledge base
│   └── unanswered.js   ← Domande senza risposta
└── vercel.json         ← Configurazione deploy
```

---

## STEP 1 — Crea il database Supabase (5 min)

1. Vai su **https://supabase.com** → Sign up con Google
2. **New project** → nome: `resort-reception` → scegli password DB → regione: `West EU (Ireland)` → Create
3. Aspetta ~1 minuto che si crei

### Crea le tabelle (copia e incolla in SQL Editor)

Nel menu a sinistra clicca **SQL Editor** → **New query** → incolla questo:

```sql
-- Conversazioni
CREATE TABLE conversations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  guest_name TEXT DEFAULT 'Ospite',
  room TEXT DEFAULT '',
  messages JSONB DEFAULT '[]',
  unanswered BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Domande senza risposta
CREATE TABLE unanswered (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  question TEXT NOT NULL,
  guest_name TEXT DEFAULT 'Ospite',
  conv_id TEXT,
  answered BOOLEAN DEFAULT false,
  answer TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Knowledge base
CREATE TABLE knowledge_base (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  key TEXT UNIQUE NOT NULL,
  value TEXT DEFAULT '',
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Abilita accesso pubblico (Row Level Security disabilitato per semplicità)
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE unanswered ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge_base ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public_access" ON conversations FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "public_access" ON unanswered FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "public_access" ON knowledge_base FOR ALL USING (true) WITH CHECK (true);
```

Clicca **Run** (▶️) — devono apparire 3 tabelle create con successo.

### Copia le credenziali Supabase

1. Menu sinistra → **Project Settings** → **API**
2. Copia:
   - **Project URL** → es. `https://abcdefgh.supabase.co`
   - **service_role key** (la seconda, quella lunga) → inizia con `eyJ...`

---

## STEP 2 — Deploy su Vercel (5 min)

1. Vai su **https://vercel.com** → Sign up con GitHub (o email)
2. Clicca **Add New Project** → **Upload** (non serve GitHub)
3. Trascina l'intera cartella `resort/` → **Deploy**
4. Aspetta ~30 secondi → il sito è online con URL tipo `resort-reception-xxx.vercel.app`

### Aggiungi le variabili d'ambiente

Dopo il deploy, nel pannello Vercel:
1. Clicca sul tuo progetto → **Settings** → **Environment Variables**
2. Aggiungi queste 4 variabili (una alla volta):

| Nome | Valore |
|------|--------|
| `ANTHROPIC_API_KEY` | La tua API key Claude (inizia con `sk-ant-...`) |
| `SUPABASE_URL` | URL copiato da Supabase es. `https://abcdefgh.supabase.co` |
| `SUPABASE_SERVICE_KEY` | service_role key di Supabase |
| `ADMIN_KEY` | La password che vuoi per il pannello staff es. `Staff@Resort2025` |

3. Clicca **Save** → poi **Redeploy** (pulsante in alto a destra)

---

## STEP 3 — Configura la password nel pannello admin (1 min)

Apri il file `public/admin.html` e trova la riga:

```javascript
const ADMIN_KEY_LOCAL = 'STAFF2025'; // ⚠️ Cambia questa con la tua password
```

Cambia `STAFF2025` con la stessa password che hai messo in `ADMIN_KEY` su Vercel.
Poi rifai il deploy (trascina di nuovo la cartella su Vercel).

---

## STEP 4 — Prima configurazione KB (5 min)

1. Apri `https://tuosito.vercel.app/admin`
2. Inserisci la password staff
3. Vai in **Knowledge Base** → compila tutte le sezioni con i dati reali del resort
4. Clicca **Salva** per ogni sezione

---

## STEP 5 — Genera il QR code (1 min)

1. Vai su **https://qr-code-generator.com** (gratis)
2. Inserisci il tuo URL: `https://tuosito.vercel.app`
3. Scarica il QR in alta risoluzione
4. Stampalo e posizionalo in reception, camera, ristorante

---

## URL DELL'APP

| Cosa | URL |
|------|-----|
| 🏖️ App ospiti (QR) | `https://tuosito.vercel.app` |
| 🎩 Pannello staff | `https://tuosito.vercel.app/admin` |

---

## COSTI IN FASE DI TEST

| Servizio | Costo |
|----------|-------|
| Vercel hosting | **Gratis** |
| Supabase database | **Gratis** (500MB) |
| Claude API | ~0.003€/messaggio — i primi 5$ sono inclusi |

**Stima: 0€/mese in fase di test** ✅

---

## PERSONALIZZARE IL NOME DEL RESORT

Cerca nei file `index.html` e `admin.html` la parola `Resort` e sostituiscila con il nome reale del tuo resort.

---

## PROBLEMI COMUNI

**"Cannot read properties of undefined"** → le variabili d'ambiente non sono state salvate correttamente su Vercel. Ricontrolla i nomi esatti.

**"401 Unauthorized" nel pannello admin** → la ADMIN_KEY su Vercel non corrisponde a quella in admin.html. Aggiornale e rideploya.

**La KB è vuota** → dopo aver salvato dalla KB del pannello admin, aspetta 5 secondi e ricarica la pagina ospiti.

---

*Resort Reception AI v2.0 — Vercel + Supabase edition*
