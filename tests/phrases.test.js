const path = require('path');
const fs = require('fs');

eval(fs.readFileSync(path.resolve(__dirname, '../src/newtab/phrases.js'), 'utf-8'));

describe('getRandomPhrase', () => {
  test('returns an object with text, translation, song, and artist', () => {
    const phrase = getRandomPhrase();
    expect(phrase).toHaveProperty('text');
    expect(phrase).toHaveProperty('translation');
    expect(phrase).toHaveProperty('song');
    expect(phrase).toHaveProperty('artist');
  });

  test('returns different phrases on multiple calls (statistical)', () => {
    const results = new Set();
    for (let i = 0; i < 50; i++) {
      results.add(getRandomPhrase().text);
    }
    expect(results.size).toBeGreaterThan(1);
  });

  test('returns phrase with non-empty text', () => {
    const phrase = getRandomPhrase();
    expect(typeof phrase.text).toBe('string');
    expect(phrase.text.length).toBeGreaterThan(0);
  });

  test('returns phrase with non-empty song', () => {
    const phrase = getRandomPhrase();
    expect(typeof phrase.song).toBe('string');
    expect(phrase.song.length).toBeGreaterThan(0);
  });
});

describe('getPhraseByIndex', () => {
  test('returns first phrase for index 0', () => {
    const phrase = getPhraseByIndex(0);
    expect(phrase.text).toBe('世界は愛に満ちている');
    expect(phrase.song).toBe('World is Mine');
  });

  test('wraps around correctly for index 99', () => {
    const phrase = getPhraseByIndex(99);
    const expectedIndex = 99 % 20;
    const allPhrases = getAllPhrases();
    expect(phrase).toEqual(allPhrases[expectedIndex]);
  });

  test('wraps around for index equal to array length', () => {
    const phrase = getPhraseByIndex(20);
    const first = getPhraseByIndex(0);
    expect(phrase).toEqual(first);
  });

  test('returns correct phrase for last index', () => {
    const phrase = getPhraseByIndex(19);
    expect(phrase.text).toBe('39ミュージック');
    expect(phrase.song).toBe('39 Music');
  });
});

describe('getAllPhrases', () => {
  test('returns all phrases', () => {
    const phrases = getAllPhrases();
    expect(Array.isArray(phrases)).toBe(true);
    expect(phrases).toHaveLength(20);
  });

  test('returns the same reference on multiple calls', () => {
    const a = getAllPhrases();
    const b = getAllPhrases();
    expect(a).toBe(b);
  });
});

describe('getPhrasesCount', () => {
  test('returns correct count of 20', () => {
    expect(getPhrasesCount()).toBe(20);
  });

  test('matches getAllPhrases length', () => {
    expect(getPhrasesCount()).toBe(getAllPhrases().length);
  });
});

describe('phrase data integrity', () => {
  test('all phrases have required properties', () => {
    const phrases = getAllPhrases();
    phrases.forEach(phrase => {
      expect(phrase).toHaveProperty('text');
      expect(phrase).toHaveProperty('translation');
      expect(phrase).toHaveProperty('translationEn');
      expect(phrase).toHaveProperty('song');
      expect(phrase).toHaveProperty('artist');
    });
  });

  test('no empty strings in text fields', () => {
    const phrases = getAllPhrases();
    phrases.forEach(phrase => {
      expect(phrase.text.trim().length).toBeGreaterThan(0);
      expect(phrase.translation.trim().length).toBeGreaterThan(0);
      expect(phrase.song.trim().length).toBeGreaterThan(0);
      expect(phrase.artist.trim().length).toBeGreaterThan(0);
    });
  });

  test('no duplicate phrases by text', () => {
    const phrases = getAllPhrases();
    const texts = phrases.map(p => p.text);
    expect(new Set(texts).size).toBe(texts.length);
  });

  test('all phrases have string types for all fields', () => {
    const phrases = getAllPhrases();
    phrases.forEach(phrase => {
      expect(typeof phrase.text).toBe('string');
      expect(typeof phrase.translation).toBe('string');
      expect(typeof phrase.translationEn).toBe('string');
      expect(typeof phrase.song).toBe('string');
      expect(typeof phrase.artist).toBe('string');
    });
  });
});
