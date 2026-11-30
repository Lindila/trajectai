import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseImport, parseSheet } from '../src/lib/imports.js';

test('lit une adresse par ligne dans des notes', () => {
  assert.deepEqual(parseImport('Mairie de Paris\n\n10 rue de Rivoli', '2026-11-30').items.map((e) => e.location), ['Mairie de Paris', '10 rue de Rivoli']);
});

test('lit le planning Sheets de la date choisie et conserve son heure', () => {
  const rows = [['Date', 'Adresse', 'Heure'], ['30/11/2026', '10 rue de Rivoli, Paris', '9:30'], ['01/12/2026', 'Lyon', '10h00']];
  assert.deepEqual(parseSheet(rows, '2026-11-30'), [{ id: '2', location: '10 rue de Rivoli, Paris', time: '09:30' }]);
});

test('refuse un tableau mal formé pour éviter de supprimer les étapes déjà synchronisées', () => {
  assert.throws(() => parseSheet([['Date', 'Adresse'], ['31/02/2026', 'Paris']], '2026-11-30'), /invalide/);
  assert.throws(() => parseSheet([['Date', 'Tâche'], ['30/11/2026', 'Courses']], '2026-11-30'), /colonnes/);
});

test('importe les événements de la journée avec lieu et ignore les récurrences', () => {
  const calendar = 'BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nDTSTART:20261130T093000\r\nLOCATION:10 rue de Rivoli\\, Paris\r\nEND:VEVENT\r\nBEGIN:VEVENT\r\nDTSTART:20261130T100000\r\nRRULE:FREQ=WEEKLY\r\nLOCATION:Paris\r\nEND:VEVENT\r\nBEGIN:VEVENT\r\nDTSTART:20261201T100000\r\nLOCATION:Lyon\r\nEND:VEVENT\r\nEND:VCALENDAR';
  const result = parseImport(calendar, '2026-11-30', true);
  assert.deepEqual(result.items, [{ location: '10 rue de Rivoli, Paris', time: '09:30' }]);
  assert.equal(result.skippedRecurring, 1);
});
