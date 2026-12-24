import test from 'node:test';
import assert from 'node:assert/strict';
import {
  scoreDistressContext,
  detectTranscriptLanguage,
  LANGUAGE_REGISTRY,
} from '../src/services/voiceSosMatcher';

test('English distress phrases trigger SOS', () => {
  for (const phrase of ['help me', 'save me', 'emergency', 'call police']) {
    const res = scoreDistressContext({ transcript: phrase, isFinal: true });
    assert.equal(res.shouldTriggerSos, true, `Expected "${phrase}" to trigger`);
    assert.equal(res.languageCode, 'en');
  }
});

test('Kannada native, romanized, and accent variants trigger SOS', () => {
  const cases = [
    'ಕಾಪಾಡಿ',
    'ಸಹಾಯ ಮಾಡಿ',
    'ನನ್ನನ್ನು ಉಳಿಸಿ',
    'kaapaadi',
    'kapadi',
    'sahaya maadi',
    'nannannu ulisi',
    'kabadi',
    'kabaadi',
  ];
  for (const phrase of cases) {
    const res = scoreDistressContext({ transcript: phrase, isFinal: true });
    assert.equal(res.shouldTriggerSos, true, `Expected Kannada "${phrase}" to trigger`);
    assert.equal(res.languageCode, 'kn');
  }
});

test('Hindi native, romanized, and accent variants trigger SOS', () => {
  const cases = ['बचाओ', 'मुझे बचाओ', 'मेरी मदद करो', 'bachao', 'mujhe bachao', 'meri madad karo', 'batao'];
  for (const phrase of cases) {
    const res = scoreDistressContext({ transcript: phrase, isFinal: true });
    assert.equal(res.shouldTriggerSos, true, `Expected Hindi "${phrase}" to trigger`);
    assert.equal(res.languageCode, 'hi');
  }
});

test('Tamil, Telugu, Malayalam, Marathi, and Bengali phrases trigger SOS', () => {
  const cases: Array<[string, string]> = [
    ['kaapathunga', 'ta'],
    ['காப்பாத்துங்க', 'ta'],
    ['kaapaadandi', 'te'],
    ['కాపాడండి', 'te'],
    ['rakshikku', 'ml'],
    ['രക്ഷിക്കൂ', 'ml'],
    ['vachva', 'mr'],
    ['वाचवा', 'mr'],
    ['banchao', 'bn'],
    ['বাঁচাও', 'bn'],
  ];
  for (const [phrase, expectedLang] of cases) {
    const res = scoreDistressContext({ transcript: phrase, isFinal: true });
    assert.equal(res.shouldTriggerSos, true, `Expected "${phrase}" to trigger`);
    assert.equal(res.languageCode, expectedLang);
  }
});

test('Mixed-language speech is detected accurately', () => {
  const res1 = scoreDistressContext({ transcript: 'please anna kaapaadi fast', isFinal: true });
  assert.equal(res1.shouldTriggerSos, true);
  assert.equal(res1.languageCode, 'kn');

  const res2 = scoreDistressContext({ transcript: 'someone following me mujhe bachao', isFinal: true });
  assert.equal(res2.shouldTriggerSos, true);
  assert.equal(res2.languageCode, 'hi');
});

test('Noisy / low-confidence interim single-word "help" is suppressed in calm context', () => {
  const res = scoreDistressContext({
    transcript: 'help',
    isFinal: false,
    asrConfidence: 0.35,
    audioRms: 15,
    motionJerk: 0.5,
    currentRiskLevel: 'LOW',
  });
  assert.equal(res.shouldTriggerSos, false);
  assert.ok(res.confidenceScore < 0.55);
});

test('Noisy environment with high RMS + motion escalates low-confidence "help" appropriately', () => {
  const res = scoreDistressContext({
    transcript: 'help',
    isFinal: false,
    asrConfidence: 0.45,
    audioRms: 68,
    motionJerk: 14,
    currentRiskLevel: 'HIGH',
    hourOfDay: 23,
  });
  assert.equal(res.shouldTriggerSos, true);
  assert.ok(res.confidenceScore >= 0.55);
});

test('False positives and benign phrases do not trigger SOS', () => {
  const benign = [
    'wait at the bus stop',
    'turn on my desktop computer',
    'she is a very helpful friend',
    'just testing save me',
    'no emergency everything is fine',
    'hello how are you doing today',
  ];
  for (const phrase of benign) {
    const res = scoreDistressContext({ transcript: phrase, isFinal: true });
    assert.equal(res.shouldTriggerSos, false, `Expected "${phrase}" NOT to trigger`);
  }
});

test('Script detection identifies native Kannada, Devanagari, Tamil, Telugu, Malayalam, Bengali', () => {
  assert.equal(detectTranscriptLanguage('ಕಾಪಾಡಿ').code, 'kn');
  assert.equal(detectTranscriptLanguage('बचाओ').code, 'hi');
  assert.equal(detectTranscriptLanguage('காப்பாத்துங்க').code, 'ta');
  assert.equal(detectTranscriptLanguage('కాపాడండి').code, 'te');
  assert.equal(detectTranscriptLanguage('രക്ഷിക്കൂ').code, 'ml');
  assert.equal(detectTranscriptLanguage('বাঁচাও').code, 'bn');
  assert.ok(LANGUAGE_REGISTRY.length >= 8);
});
