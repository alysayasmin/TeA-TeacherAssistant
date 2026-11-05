'use strict';

const mockCreateCompletion = jest.fn();
const mockUploadStream = jest.fn();

jest.mock('groq-sdk', () => jest.fn().mockImplementation(() => ({
  chat: { completions: { create: mockCreateCompletion } }
})));
jest.mock('../config/cloudinary', () => ({
  uploader: { upload_stream: mockUploadStream }
}));

const aiService = require('../services/geminiService');
const { uploadBuffer } = require('../services/cloudinaryService');

let consoleSpy;
beforeEach(() => {
  mockCreateCompletion.mockReset();
  mockUploadStream.mockReset();
  consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  process.env.CLOUDINARY_CLOUD_NAME = 'cloud';
  process.env.CLOUDINARY_API_KEY = 'key';
  process.env.CLOUDINARY_API_SECRET = 'secret';
  process.env.GROQ_API_KEY = 'groq-key';
});
afterEach(() => consoleSpy.mockRestore());

const completion = (content) => ({ choices: [{ message: { content } }] });

describe('Groq AI service', () => {
  const course = { name: 'Biology', description: 'Course description' };

  test('generates structured learning material', async () => {
    mockCreateCompletion.mockResolvedValue(completion(JSON.stringify({ title: ' Animalia ', content: ' Draft ' })));
    await expect(aiService.generateLearningMaterial({
      course, topic: 'Animalia', grade: '10', duration: 45,
      difficulty: 'Intermediate', additionalInstructions: 'Examples'
    })).resolves.toEqual({ title: 'Animalia', content: 'Draft' });
    expect(mockCreateCompletion).toHaveBeenCalledWith(expect.objectContaining({
      model: aiService.MODEL,
      response_format: { type: 'json_object' },
      messages: expect.arrayContaining([
        expect.objectContaining({ role: 'system' }),
        expect.objectContaining({ role: 'user' })
      ])
    }));
  });

  test('generates material with optional values absent', async () => {
    mockCreateCompletion.mockResolvedValue(completion('```json\n{"title":"T","content":"C"}\n```'));
    await expect(aiService.generateLearningMaterial({ course: { name: 'X', description: null }, topic: 'Topic' })).resolves.toEqual({ title: 'T', content: 'C' });
  });

  test.each([
    [completion('')],
    [completion('{}')],
    [completion('not-json')],
    [{}]
  ])('maps unusable material response to AIServiceError', async (response) => {
    mockCreateCompletion.mockResolvedValue(response);
    await expect(aiService.generateLearningMaterial({ course, topic: 'X' })).rejects.toEqual({ name: 'AIServiceError' });
  });

  test.each([undefined, 'normal', 'explain', 'example', 'quiz'])('answers Ask TeA action %s', async (action) => {
    mockCreateCompletion.mockResolvedValue(completion(JSON.stringify({ scope: 'related', answer: ' Answer ' })));
    await expect(aiService.askTea({ course, material: { title: 'M', content: 'Context' }, question: 'Q', action })).resolves.toBe('Answer');
    const request = mockCreateCompletion.mock.calls[0][0];
    expect(request.messages[1].content).toContain(`REQUESTED ACTION\n${action || 'normal'}:`);
    expect(request.messages[0].content).toContain('Generate a quiz only when REQUESTED ACTION is quiz');
  });

  test('sends explicit database context for a relevant material question', async () => {
    mockCreateCompletion.mockResolvedValue(completion(JSON.stringify({ scope: 'related', answer: '**Rantai makanan** adalah hubungan makan dan dimakan.' })));
    await expect(aiService.askTea({
      course: { name: 'Biologi Kelas X', description: 'Ekologi' },
      material: { title: 'Ekosistem dan Rantai Makanan', content: 'Produsen dimakan konsumen.' },
      question: 'Apa itu rantai makanan?'
    })).resolves.toContain('Rantai makanan');
    const request = mockCreateCompletion.mock.calls[0][0];
    expect(request.messages[1].content).toContain('SELECTED COURSE\nName: Biologi Kelas X');
    expect(request.messages[1].content).toContain('SELECTED MATERIAL\nTitle: Ekosistem dan Rantai Makanan');
    expect(request.messages[1].content).toContain('MATERIAL CONTENT\nProdusen dimakan konsumen.');
    expect(request.messages[1].content).toContain('STUDENT QUESTION\nApa itu rantai makanan?');
  });

  test('enforces fixed responses for unrelated and insufficient questions', async () => {
    mockCreateCompletion.mockResolvedValueOnce(completion(JSON.stringify({ scope: 'unrelated', answer: 'Lionel Messi adalah pemain sepak bola.' })));
    await expect(aiService.askTea({ course, material: { title: 'Ekosistem', content: 'Rantai makanan' }, question: 'Siapa Messi?', action: 'quiz' }))
      .resolves.toBe(aiService.OUT_OF_SCOPE_RESPONSE);
    mockCreateCompletion.mockResolvedValueOnce(completion(JSON.stringify({ scope: 'insufficient', answer: 'Invented fact' })));
    await expect(aiService.askTea({ course, material: { title: 'Ekosistem', content: 'Rantai makanan' }, question: 'Berapa populasi tepatnya?' }))
      .resolves.toBe(aiService.INSUFFICIENT_CONTEXT_RESPONSE);
  });

  test('answers without Material and maps unusable/provider errors', async () => {
    mockCreateCompletion.mockResolvedValueOnce(completion(JSON.stringify({ scope: 'related', answer: 'Answer' })));
    await expect(aiService.askTea({ course: { name: 'X' }, material: null, question: 'Q' })).resolves.toBe('Answer');
    mockCreateCompletion.mockResolvedValueOnce(completion(' '));
    await expect(aiService.askTea({ course, material: null, question: 'Q' })).rejects.toEqual({ name: 'AIServiceError' });
    mockCreateCompletion.mockResolvedValueOnce(completion(JSON.stringify({ scope: 'unknown', answer: 'Answer' })));
    await expect(aiService.askTea({ course, material: null, question: 'Q' })).rejects.toEqual({ name: 'AIServiceError' });
    mockCreateCompletion.mockRejectedValueOnce(new Error('provider down'));
    await expect(aiService.askTea({ course, material: null, question: 'Q' })).rejects.toEqual({ name: 'AIServiceError' });
  });

  test('generates and validates a quiz without changing its contract', async () => {
    const quiz = {
      title: 'Animalia Quiz', description: 'Review', source: 'ai',
      questions: [{
        questionText: 'Which is an animal?',
        options: [{ optionText: 'Cat', isCorrect: true }, { optionText: 'Rock', isCorrect: false }]
      }]
    };
    mockCreateCompletion.mockResolvedValueOnce(completion(JSON.stringify(quiz)));
    await expect(aiService.generateQuiz({ material: { title: 'Animalia', content: 'Animals' }, numberOfQuestions: 1 }))
      .resolves.toEqual(quiz);

    mockCreateCompletion.mockResolvedValueOnce(completion(JSON.stringify({ ...quiz, source: 'manual' })));
    await expect(aiService.generateQuiz({ material: { title: 'Animalia', content: 'Animals' }, numberOfQuestions: 1 }))
      .rejects.toEqual({ name: 'AIServiceError' });
    await expect(aiService.generateQuiz({ material: {}, numberOfQuestions: 0 }))
      .rejects.toEqual(expect.objectContaining({ status: 400 }));
  });

  test('fails safely when Groq key is absent', async () => {
    delete process.env.GROQ_API_KEY;
    await expect(aiService.askTea({ course, material: null, question: 'Q' })).rejects.toEqual({ name: 'AIServiceError' });
  });
});

describe('Cloudinary service', () => {
  test('uploads buffer and returns safe fields', async () => {
    mockUploadStream.mockImplementation((options, callback) => ({
      end: () => callback(null, { secure_url: 'https://cdn.test/a', public_id: 'a', resource_type: 'image', secret: 'hidden' })
    }));
    await expect(uploadBuffer(Buffer.from('data'), { folder: 'tea' })).resolves.toEqual({
      secure_url: 'https://cdn.test/a', public_id: 'a', resource_type: 'image'
    });
  });

  test('maps provider and incomplete responses to CloudinaryError', async () => {
    mockUploadStream.mockImplementationOnce((options, callback) => ({ end: () => callback(new Error('down')) }));
    await expect(uploadBuffer(Buffer.from('x'))).rejects.toEqual({ name: 'CloudinaryError' });
    mockUploadStream.mockImplementationOnce((options, callback) => ({ end: () => callback(null, {}) }));
    await expect(uploadBuffer(Buffer.from('x'))).rejects.toEqual({ name: 'CloudinaryError' });
  });

  test('fails safely when credentials are absent', async () => {
    delete process.env.CLOUDINARY_API_SECRET;
    await expect(uploadBuffer(Buffer.from('x'))).rejects.toEqual({ name: 'CloudinaryError' });
  });
});
