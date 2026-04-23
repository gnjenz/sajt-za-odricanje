import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

interface RenunciationEntry {
  id: string;
  submittedBy: string;
  renouncedTarget: string;
  renunciationReason: string;
  likes: number;
}

const browserDistFolder = join(import.meta.dirname, '../browser');
const dataDirectory = process.env['DATA_DIR'] || join(process.cwd(), 'data');
const renunciationsFilePath = join(dataDirectory, 'renunciations.json');

const app = express();
const angularApp = new AngularNodeAppEngine();
let writeQueue = Promise.resolve();

app.use(express.json());

app.get('/api/renunciations', async (_req, res) => {
  const entries = await readRenunciations();
  res.json(entries);
});

app.post('/api/renunciations', async (req, res) => {
  const body = req.body as Partial<RenunciationEntry>;

  if (!isValidEntry(body)) {
    res.status(400).json({ message: 'Neispravni podaci za objavu.' });
    return;
  }

  const nextEntry: RenunciationEntry = {
    id: body.id,
    submittedBy: body.submittedBy.trim(),
    renouncedTarget: body.renouncedTarget.trim(),
    renunciationReason: body.renunciationReason.trim(),
    likes: typeof body.likes === 'number' ? body.likes : 0,
  };

  const entries = await readRenunciations();
  const nextEntries = [nextEntry, ...entries];
  await writeRenunciations(nextEntries);

  res.status(201).json(nextEntry);
});

app.patch('/api/renunciations/:id/like', async (req, res) => {
  const entryId = req.params['id'];
  const entries = await readRenunciations();
  const entryIndex = entries.findIndex((entry) => entry.id === entryId);

  if (entryIndex === -1) {
    res.status(404).json({ message: 'Objava nije pronadjena.' });
    return;
  }

  const updatedEntry: RenunciationEntry = {
    ...entries[entryIndex],
    likes: entries[entryIndex].likes + 1,
  };

  const nextEntries = [...entries];
  nextEntries[entryIndex] = updatedEntry;
  await writeRenunciations(nextEntries);

  res.json(updatedEntry);
});

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);

async function readRenunciations(): Promise<RenunciationEntry[]> {
  try {
    const content = await readFile(renunciationsFilePath, 'utf8');
    const parsed = JSON.parse(content) as unknown;

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(isStoredEntry);
  } catch (error) {
    const nodeError = error as NodeJS.ErrnoException;

    if (nodeError.code === 'ENOENT') {
      return [];
    }

    throw error;
  }
}

async function writeRenunciations(entries: RenunciationEntry[]): Promise<void> {
  await mkdir(dirname(renunciationsFilePath), { recursive: true });

  const nextWrite = writeQueue
    .catch(() => undefined)
    .then(() => writeFile(renunciationsFilePath, JSON.stringify(entries, null, 2), 'utf8'));

  writeQueue = nextWrite.then(() => undefined);

  await nextWrite;
}

function isValidEntry(entry: Partial<RenunciationEntry>): entry is RenunciationEntry {
  return typeof entry.id === 'string'
    && typeof entry.submittedBy === 'string'
    && typeof entry.renouncedTarget === 'string'
    && typeof entry.renunciationReason === 'string'
    && typeof entry.likes === 'number';
}

function isStoredEntry(entry: unknown): entry is RenunciationEntry {
  if (!entry || typeof entry !== 'object') {
    return false;
  }

  const candidate = entry as Partial<RenunciationEntry>;
  return isValidEntry(candidate);
}
